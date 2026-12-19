// Dựng trang tĩnh vào thư mục public/ — không cần cài thêm gói nào.
//   node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(GOC, 'src'), RA = join(GOC, 'public'), DL = join(GOC, 'du-lieu');
const docJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
// GIA_GOOGLE=1: thay nút Đăng nhập Google bằng nút giả lập (mã "gia:<email>", máy chủ giả scripts/may-chu-gia.mjs chấp nhận).
// Chỉ dùng khi thử trên máy, không bao giờ bật khi đưa lên mạng.
const GIA_GOOGLE = `window.google = { accounts: { id: {
  initialize: function (o) { window.__ggCb = o.callback; },
  renderButton: function (el) { el.innerHTML = '<button type="button" class="nut" id="gg-gia">Tiếp tục với Google (giả lập)</button>';
    el.firstChild.onclick = function () { window.__ggCb({ credential: 'gia:' + (window.__ggEmail || 'khach.thu@gmail.com') }); }; },
  disableAutoSelect: function () {} } } };\n`;
// mã băm thẻ chia sẻ: đổi tên/ngày/mẫu/ảnh thì đổi tên file ảnh thumbnail (Zalo/Facebook lấy ảnh mới)
export const bamOG = (og) => createHash('sha256').update(JSON.stringify([og.t, og.m, og.a, og.mau])).digest('hex').slice(0, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function build({ imLang = false } = {}) {
  const canhBao = [];
  const chung = docJson(join(DL, 'cau-hinh.json'));
  // Khi web chạy trong thư mục con (ví dụ GitHub Pages của kho thường: /ten-kho), đặt DUONG_DAN_GOC=/ten-kho
  const GOC_WEB = (process.env.DUONG_DAN_GOC || '').replace(/\/$/, '');
  if (process.env.DIA_CHI_WEB) chung.diaChiWeb = process.env.DIA_CHI_WEB;
  if (process.env.API_URL) chung.apiUrl = process.env.API_URL; // dùng khi thử với máy chủ giả lập
  if (process.env.GOOGLE_CLIENT_ID) chung.googleClientId = process.env.GOOGLE_CLIENT_ID;
  if (GOC_WEB) chung.duongDanCuaHang = GOC_WEB + '/';
  const web = (chung.diaChiWeb || '').replace(/\/$/, '');
  const tuyetDoi = (u) => (!u ? '' : /^https?:/.test(u) ? u : web + (u.startsWith('/') ? u : '/' + u));

  // danh sách mẫu lấy từ thiep.js để chỉ khai báo ở một nơi
  const js = readFileSync(join(SRC, 'assets', 'thiep.js'), 'utf8');
  const dsMau = [...js.matchAll(/'([a-z-]+)':\s*\{ ten: '([^']+)'/g)].map((m) => ({ id: m[1], ten: m[2] }));

  rmSync(RA, { recursive: true, force: true });
  // Không đưa lên mạng: ảnh gốc (_goc), bảng điều khiển (chỉ chạy ở máy), thư viện nhạc (chỉ chép bài đang dùng).
  const boQua = /[\\/](_goc|quan-tri|soan-thiep|nhac)([\\/]|$)|DOC-TRUOC\.txt$/; // assets/quan-tri.* được dùng cho trang /tao-thiep/
  cpSync(SRC, RA, { recursive: true, filter: (f) => !boQua.test(f.slice(SRC.length)) });
  writeFileSync(join(RA, 'assets', 'cau-hinh.js'),
    '/* Sinh tự động từ du-lieu/cau-hinh.json — đừng sửa tay */\nwindow.CAU_HINH = ' + JSON.stringify(chung) + ';\nwindow.DS_MAU = ' + JSON.stringify(dsMau) + ';\n' +
    (process.env.GIA_GOOGLE ? GIA_GOOGLE : ''));

  const v = Date.now().toString(36); // chống cache khi cập nhật
  function khung(cfg, { duongDan, anTimKiem = true, xemTruoc = false, taiOnline = false, anh1200 = true } = {}) {
    const cs = cfg?.chiaSe || {};
    const tieuDe = cs.tieuDe || (cfg && cfg.chuRe ? `Thiệp mời cưới ${cfg.chuRe?.ten} & ${cfg.coDau?.ten}` : 'Xem trước thiệp');
    const moTa = cs.moTa || 'Trân trọng kính mời quý khách tới dự lễ thành hôn của chúng tôi.';
    const anh = tuyetDoi(cs.anh || cfg?.anh?.bia || '');
    const duLieu = cfg && !taiOnline ? `<script id="du-lieu-thiep" type="application/json">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>` : '';
    return `<!doctype html>
<html lang="vi"${xemTruoc ? ' data-xem-truoc' : ''}${cfg && cfg.mau ? ` data-mau="${esc(cfg.mau)}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(tieuDe)}</title>
<meta name="description" content="${esc(moTa)}">
${anTimKiem ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<meta property="og:type" content="website">
<meta property="og:title" content="${esc(tieuDe)}">
<meta property="og:description" content="${esc(moTa)}">
${anh ? `<meta property="og:image" content="${esc(anh)}">\n${anh1200 ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' : ''}<meta name="twitter:card" content="summary_large_image">\n` : ''}${duongDan ? `<meta property="og:url" content="${esc(web + duongDan)}">\n` : ''}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="icon" type="image/svg+xml" href="/assets/logo.svg">
<link rel="stylesheet" href="/assets/thiep.css?v=${v}">
</head>
<body>
<div id="app"></div>
${duLieu}
<script src="/assets/cau-hinh.js?v=${v}"></script>
<script src="/assets/am-lich.js?v=${v}"></script>
<script src="/assets/thiep.js?v=${v}"></script>
</body>
</html>
`;
  }
  const ghi = (duongDan, html) => { const d = join(RA, duongDan); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), html); };

  // thiệp của từng khách
  const dsThiep = [];
  for (const f of readdirSync(join(DL, 'thiep')).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
    let cfg;
    try { cfg = docJson(join(DL, 'thiep', f)); } catch (e) { canhBao.push(`${f}: JSON lỗi cú pháp — ${e.message}`); continue; }
    const id = f.replace(/\.json$/, '');
    if (cfg.id !== id) canhBao.push(`${f}: "id" phải trùng tên file (đang là "${cfg.id}")`);
    cfg.id = id;
    if (!/^[a-z0-9-]+$/.test(id)) canhBao.push(`${f}: tên file chỉ dùng chữ thường không dấu, số và dấu gạch ngang`);
    if (!dsMau.some((m) => m.id === cfg.mau)) canhBao.push(`${f}: mẫu "${cfg.mau}" không tồn tại (có: ${dsMau.map((m) => m.id).join(', ')})`);
    if (!cfg.chuRe?.ten || !cfg.coDau?.ten) canhBao.push(`${f}: thiếu tên chú rể/cô dâu`);
    (cfg.suKien || []).forEach((s, i) => {
      const ten = `sự kiện ${i + 1}${s.ten ? ' (' + s.ten + ')' : ''}`;
      if (!s.thoiGian) canhBao.push(`${f}: ${ten} chưa có ngày giờ`);
      else if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s.thoiGian)) canhBao.push(`${f}: ${ten} — ngày giờ phải dạng 2027-01-17T11:00`);
      ['gioDonKhach', 'gioKhaiTiec'].forEach((k) => { if (s[k] && !/^\d{1,2}:\d{2}$/.test(s[k])) canhBao.push(`${f}: ${ten} — ${k === 'gioDonKhach' ? 'giờ đón khách' : 'giờ khai tiệc'} phải dạng 17:30`); });
    });
    const anhCuc = [cfg.anh?.bia, ...(cfg.anh?.album || []), cfg.nhac?.src, cfg.chiaSe?.anh, ...(cfg.mungCuoi || []).map((m) => m.anhQR), ...(cfg.chuyenTinhYeu || []).map((c) => c.anh)];
    anhCuc.filter((u) => u && u.startsWith('/')).forEach((u) => { if (!existsSync(join(SRC, decodeURI(u)))) canhBao.push(`${f}: không thấy file ${u} (đặt trong src${u})`); });
    if (cfg.chiaSe?.anh && /\.(svg|webp)$/i.test(cfg.chiaSe.anh)) canhBao.push(`${f}: ảnh chia sẻ nên là .jpg/.png để Zalo/Facebook hiển thị`);
    if (cfg.nhac?.src?.startsWith('/nhac/')) {
      const nguon = join(SRC, decodeURI(cfg.nhac.src));
      if (existsSync(nguon)) { mkdirSync(join(RA, 'nhac'), { recursive: true }); cpSync(nguon, join(RA, decodeURI(cfg.nhac.src))); }
    }
    ghi(`t/${id}`, khung(cfg, { duongDan: `/t/${id}/` }));
    dsThiep.push(id);
  }

  // trang xem mẫu: mỗi mẫu dùng dữ liệu demo
  // dữ liệu cố định cho trang xem mẫu và trang bán hàng — không sửa từ bảng điều khiển, để ảnh khách không lộ ra trang mẫu
  const demo = docJson(join(DL, 'mau-trinh-bay.json'));
  writeFileSync(join(RA, 'assets', 'demo', 'thiep-demo.json'), JSON.stringify(demo, null, 2));
  for (const m of dsMau) ghi(`mau/${m.id}`, khung({ ...demo, mau: m.id }, { duongDan: `/mau/${m.id}/` }));
  ghi('xem-truoc', khung(null, { xemTruoc: true }));
  // trang chung /t/?id=<mã> (link cũ): Zalo/Facebook chỉ đọc thẻ tĩnh nên dùng ảnh trung tính, không có tên cô dâu chú rể
  const ogChung = { chiaSe: { tieuDe: 'Thiệp mời cưới', moTa: 'Trân trọng kính mời quý khách tới dự lễ thành hôn của chúng tôi.', anh: '/assets/chia-se-chung.jpg' } };
  ghi('t', khung(ogChung, { duongDan: '/t/', taiOnline: true }));

  // thiệp khách tự làm online: trang /t/<mã>/ có thẻ chia sẻ riêng (tên, ảnh), nội dung vẫn đọc từ máy chủ khi mở.
  // Danh sách do bản dựng GitHub Actions lấy từ Apps Script ghi vào du-lieu/chia-se.json (không commit).
  const dsOnline = [];
  const fileCS = join(DL, 'chia-se.json');
  if (existsSync(fileCS)) {
    let ds = [];
    try { ds = docJson(fileCS); } catch (e) { canhBao.push(`chia-se.json lỗi cú pháp — ${e.message}`); }
    for (const og of Array.isArray(ds) ? ds : []) {
      const id = String(og?.id || '');
      if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(id) || dsThiep.includes(id) || !og.t) continue;
      // ảnh thumbnail = ảnh chụp màn bìa của thiệp, do scripts/chup-chia-se.mjs tạo sau khi dựng
      const anh = `/t/${id}/anh-${bamOG(og)}.jpg`;
      ghi(`t/${id}`, khung({ mau: dsMau.some((m) => m.id === og.mau) ? og.mau : undefined, chiaSe: { tieuDe: og.t, moTa: og.m, anh } },
        { duongDan: `/t/${id}/`, taiOnline: true }));
      dsOnline.push(id);
    }
  }
  // dấu vết danh sách để bản dựng định kỳ bỏ qua khi không có gì đổi (chỉ là chuỗi băm, không chứa dữ liệu thiệp)
  writeFileSync(join(RA, 'assets', 'chia-se.ver'), existsSync(fileCS) ? createHash('sha256').update(readFileSync(fileCS)).digest('hex').slice(0, 16) : 'khong');
  // link /t/<mã>/ chưa có trang riêng (thiệp vừa tạo, bản dựng chưa chạy): chuyển sang /t/?id=<mã>
  writeFileSync(join(RA, '404.html'), `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thiệp mời cưới</title><meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="Thiệp mời cưới"><meta property="og:description" content="Trân trọng kính mời quý khách tới dự lễ thành hôn của chúng tôi.">
<meta property="og:image" content="${esc(tuyetDoi('/assets/chia-se-chung.jpg'))}">
<script>(function () {
  var goc = ${JSON.stringify(GOC_WEB)}, m = location.pathname.slice(goc.length).match(/^\\/t\\/([a-z0-9][a-z0-9-]{1,59})\\/?$/);
  if (m) location.replace(goc + '/t/?id=' + m[1] + (location.search ? '&' + location.search.slice(1) : '') + location.hash);
})();</script>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#444;text-align:center;padding:15vh 16px}a{color:#a0526b}</style>
</head><body><p>Không tìm thấy trang.</p><p><a href="${GOC_WEB}/">Về trang chủ</a></p></body></html>
`);

  if (GOC_WEB) themGocWeb(RA, GOC_WEB);
  writeFileSync(join(RA, 'robots.txt'), 'User-agent: *\nDisallow: /t/\nDisallow: /quan-ly/\nDisallow: /xem-truoc/\nDisallow: /soan-thiep/\nDisallow: /tao-thiep/\n');
  if (!imLang) {
    console.log(`Đã dựng ${dsThiep.length} thiệp (${dsThiep.join(', ')}) + ${dsOnline.length} trang chia sẻ thiệp online + ${dsMau.length} trang mẫu vào public/`);
    canhBao.forEach((c) => console.warn('  ⚠ ' + c));
  }
  return canhBao;
}

// thêm tiền tố thư mục con vào mọi đường dẫn tuyệt đối /assets/, /mau/, /t/… trong html, js, css, json
function themGocWeb(thuMuc, goc) {
  const MUC = '(assets|anh|mau|t|nhac|quan-ly|xem-truoc|tao-thiep)';
  const re = new RegExp('(["\'(=,\\s])/' + MUC + '/', 'g');
  for (const ten of readdirSync(thuMuc, { withFileTypes: true })) {
    const p = join(thuMuc, ten.name);
    if (ten.isDirectory()) { themGocWeb(p, goc); continue; }
    if (!/\.(html|js|css|json)$/.test(ten.name)) continue;
    let s = readFileSync(p, 'utf8');
    const moi = s.replace(re, (m, truoc, muc) => truoc + goc + '/' + muc + '/').replace(/href="\/"/g, 'href="' + goc + '/"');
    if (moi !== s) writeFileSync(p, moi);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cb = build();
  if (cb.length) process.exitCode = 1;
}
