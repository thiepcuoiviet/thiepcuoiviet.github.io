// Giả lập môi trường Google Apps Script để chạy apps-script/Code.gs trên máy (Sheets, Drive, Cache, Lock, Properties,
// kiểm tra mã đăng nhập Google). Dùng cho scripts/thu-may-chu.mjs (test) và scripts/may-chu-gia.mjs (máy chủ giả để thử giao diện).
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';

export const CLIENT = 'thu-client.apps.googleusercontent.com';

export function taoMoiTruong() {
  const so = {}; // tên trang tính → mảng 2 chiều
  class Range {
    constructor(sh, r, c, nr = 1, nc = 1) { Object.assign(this, { sh, r, c, nr, nc }); }
    get d() { return so[this.sh.ten]; }
    o(i, j) { const row = this.d[this.r - 1 + i] || []; const v = row[this.c - 1 + j]; return v === undefined ? '' : v; }
    getValue() { return this.o(0, 0); }
    getValues() { return Array.from({ length: this.nr }, (_, i) => Array.from({ length: this.nc }, (_, j) => this.o(i, j))); }
    setValue(v) { return this.setValues(Array.from({ length: this.nr }, () => Array.from({ length: this.nc }, () => v))); }
    setValues(vs) {
      vs.forEach((row, i) => row.forEach((v, j) => { const rr = this.r - 1 + i; while (this.d.length <= rr) this.d.push([]); this.d[rr][this.c - 1 + j] = v; }));
      return this;
    }
    setNumberFormat() { return this; } insertCheckboxes() { return this; } setFontWeight() { return this; } setBackground() { return this; }
    setFontStyle() { return this; } setFontColor() { return this; } protect() { return { setDescription() { return { setWarningOnly() {} }; } }; }
    offset(dr, dc, nr, nc) { return new Range(this.sh, this.r + dr, this.c + dc, nr, nc); }
  }
  class Sheet {
    constructor(ten) { this.ten = ten; so[ten] = so[ten] || []; }
    getName() { return this.ten; }
    setName(t) { so[t] = so[this.ten]; delete so[this.ten]; this.ten = t; return this; }
    getRange(r, c, nr, nc) { return new Range(this, r, c, nr, nc); }
    getLastRow() { return so[this.ten].length; }
    getDataRange() { const d = so[this.ten]; return new Range(this, 1, 1, d.length, Math.max(1, ...d.map((x) => x.length))); }
    appendRow(row) { so[this.ten].push(row.slice()); }
    deleteRow(r) { so[this.ten].splice(r - 1, 1); }
    deleteRows(r, n) { so[this.ten].splice(r - 1, n); }
    setFrozenRows() {} setColumnWidth() {}
  }
  const ssChinh = { getSheetByName: (t) => (so[t] ? new Sheet(t) : null), insertSheet: (t) => new Sheet(t) };
  const sheetRieng = {};
  const bo = new Map(), pr = new Map([['GOOGLE_CLIENT_ID', CLIENT]]);
  const ma = {}; // mã Google giả → thông tin
  const g = {
    console,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ssChinh,
      create: (ten) => { const id = 'ss' + Object.keys(sheetRieng).length; const tabs = {}; const s = {
        ten, getId: () => id, getUrl: () => 'https://sheet/' + id, getSheets: () => [mk('Sheet1')], insertSheet: (t) => mk(t),
        getSheetByName: (t) => tabs[t] || null, addEditor: (e) => { s.editor = e; } };
        function mk(t) { const sh = new Sheet(id + ':' + t); sh.setName = (n) => { so[id + ':' + n] = so[sh.ten]; sh.ten = id + ':' + n; tabs[n] = sh; return sh; }; tabs[t] = sh; return sh; }
        sheetRieng[id] = s; return s; },
      openById: (id) => { if (!sheetRieng[id]) throw new Error('không có'); return sheetRieng[id]; }
    },
    DriveApp: (() => { // Drive giả có trạng thái: thư mục theo tên, file theo id, cờ thùng rác
      const tep = {}, thuMuc = [];
      const lap = (ds) => { const a = ds.slice(); return { hasNext: () => a.length > 0, next: () => a.shift() }; };
      const mkTep = (id, cha) => (tep[id] = tep[id] || { id, cha, trashed: false, chiaSe: 'ANYONE_WITH_LINK', getId: () => id, setSharing(a) { this.chiaSe = a; }, moveTo(f) { this.cha = f; }, setTrashed(v) { this.trashed = !!v; }, isTrashed() { return this.trashed || !!(this.cha && this.cha.trashed); } });
      const mkThuMuc = (ten, cha) => { const f = { ten, cha, trashed: false, getName: () => ten, setTrashed(v) { f.trashed = !!v; }, isTrashed: () => f.trashed,
        getFoldersByName: (t) => lap(thuMuc.filter((x) => x.cha === f && x.ten === t && !x.trashed)), createFolder: (t) => mkThuMuc(t, f),
        getFiles: () => lap(Object.values(tep).filter((x) => x.cha === f && !x.trashed)),
        createFile: (b) => { const x = mkTep('tep' + Object.keys(tep).length, f); x.ten = b && b.ten; return Object.assign(x, { getUrl: () => 'https://drive/' + x.id }); } };
        thuMuc.push(f); return f; };
      return { tep, thuMuc, Access: { PRIVATE: 'PRIVATE', ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { NONE: 'NONE', VIEW: 'VIEW' }, getFileById: (id) => mkTep(id, null),
        getFoldersByName: (t) => lap(thuMuc.filter((x) => !x.cha && x.ten === t && !x.trashed)), createFolder: (t) => mkThuMuc(t, null) };
    })(),
    CacheService: { getScriptCache: () => ({ // có hạn như Google: put(k, v, giây)
      get: (k) => { const x = bo.get(k); if (!x) return null; if (x.het && x.het < Date.now()) { bo.delete(k); return null; } return x.v; },
      put: (k, v, giay) => bo.set(k, { v: String(v), het: giay ? Date.now() + giay * 1000 : 0 }) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (pr.has(k) ? pr.get(k) : null), setProperty: (k, v) => pr.set(k, v), deleteProperty: (k) => pr.delete(k), getKeys: () => [...pr.keys()] }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (_a, s) => [...createHash('sha256').update(String(s)).digest()].map((b) => (b > 127 ? b - 256 : b)),
      getUuid: () => randomUUID(), sleep() {}, formatDate: (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
      base64Decode: () => [], newBlob: () => ({})
    },
    UrlFetchApp: {
      soLan: 0,
      tinTG: [],
      fetch(url, tc) {
        if (url.indexOf('https://my.sepay.vn/userapi/') === 0) { // giả lập SePay: danh sách, chi tiết giao dịch
          const ok = tc && tc.headers && tc.headers.Authorization === 'Bearer SP-DUNG', ds = g.UrlFetchApp.gdSePay || [];
          const m = url.match(/details\/([^?]+)/), kq = !ok ? { status: 401, error: 'Sai khoá API' } : m ? { status: 200, transaction: ds.find((x) => String(x.id) === decodeURIComponent(m[1])) || null } : { status: 200, transactions: ds.slice().reverse() };
          return { getResponseCode: () => (ok ? 200 : 401), getContentText: () => JSON.stringify(kq) };
        }
        if (url.indexOf('https://api.github.com/') === 0) { // giả lập GitHub: xác thực GITHUB_TOKEN của Actions, gọi bản dựng
          const tk = ((tc && tc.headers && tc.headers.Authorization) || '').replace('Bearer ', '');
          if (/installation\/repositories$/.test(url)) {
            const kho = tk === 'ghs_DUNGDUNGDUNGDUNGDUNG' ? 'thiepcuoiviet/thiepcuoiviet.github.io' : tk === 'ghs_KHACKHACKHACKHACKHAC' ? 'ke-xau/kho-khac' : '';
            return { getResponseCode: () => (kho ? 200 : 401), getContentText: () => JSON.stringify(kho ? { repositories: [{ full_name: kho }] } : { message: 'Bad credentials' }) };
          }
          if (/\/dispatches$/.test(url)) { const ok = tk === 'github_pat_DUNG'; if (ok) g.UrlFetchApp.goiDung = (g.UrlFetchApp.goiDung || 0) + 1; return { getResponseCode: () => (ok ? 204 : 401), getContentText: () => '' }; }
          return { getResponseCode: () => 404, getContentText: () => '{}' };
        }
        if (url.indexOf('https://api.telegram.org/bot') === 0) { // giả lập Telegram: ghi lại tin đã gửi
          const ok = /\/botTK-DUNG\//.test(url);
          if (/sendMessage$/.test(url) && ok) g.UrlFetchApp.tinTG.push(JSON.parse(tc.payload));
          const kq = !ok ? { ok: false } : /getUpdates$/.test(url) ? { ok: true, result: g.UrlFetchApp.capNhatTG || [] } : { ok: true };
          return { getResponseCode: () => (ok ? 200 : 401), getContentText: () => JSON.stringify(kq) };
        }
        g.UrlFetchApp.soLan++;
        const t = decodeURIComponent(url.split('id_token=')[1] || ''), p = ma[t] || (/^gia:[^@\s]+@[^@\s]+$/.test(t) ? { aud: CLIENT, iss: 'accounts.google.com', email: t.slice(4), email_verified: true, exp: String(Math.floor(Date.now() / 1000) + 3600), name: 'Khách thử' } : null);
        return { getResponseCode: () => (p ? 200 : 400), getContentText: () => JSON.stringify(p || { error: 'invalid_token' }) };
      }
    },
    Session: { getScriptTimeZone: () => 'Asia/Ho_Chi_Minh', getEffectiveUser: () => ({ getEmail: () => 'chu.cua.hang@gmail.com' }) },
    MailApp: { thu: [], sendEmail: (o) => { g.MailApp.thu.push(o); }, getRemainingDailyQuota: () => 99 },
    ScriptApp: { getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/GIA/exec' }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ setMimeType: () => ({ noiDung: s }) }) },
    HtmlService: {}
  };
  g.Utilities.formatDate = (d, _tz, f) => { const p = (n) => String(n).padStart(2, '0'); const ngay = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); if (f === 'dd/MM/yyyy') return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear(); return /HH/.test(f) ? ngay + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()) : ngay; };
  vm.createContext(g);
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), g);
  g.GOOGLE_CLIENT_ID = ''; // chỉ dùng Client ID giả trong Script Properties, không dùng Client ID thật ghi trong Code.gs
  const post = (o) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify(o) } }).noiDung);
  const postQ = (q, o) => JSON.parse(g.doPost({ parameter: q, postData: { contents: JSON.stringify(o) } }).noiDung);
  const get = (o) => JSON.parse(g.doGet({ parameter: o }).noiDung);
  const maGoogle = (email, them = {}) => { const t = 'tk-' + randomUUID(); ma[t] = { aud: CLIENT, iss: 'https://accounts.google.com', email, email_verified: 'true', exp: String(Math.floor(Date.now() / 1000) + 3600), name: 'Người thử', ...them }; return t; };
  return { g, so, post, postQ, get, maGoogle, pr, bo, sheetRieng };
}

