// Chạy ở máy: node scripts/serve.mjs  → http://localhost:8686  (bảng điều khiển: /quan-tri/)
// Tự dựng lại khi sửa src/ hoặc du-lieu/. API ghi file chỉ nhận yêu cầu từ chính máy này.
import { createServer } from 'node:http';
import { readFile, writeFile, stat, readdir, mkdir } from 'node:fs/promises';
import { watch, existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { join, extname, posix, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const RA = join(GOC, 'public'), SRC = join(GOC, 'src'), DS_THIEP = join(GOC, 'du-lieu', 'thiep'), NHAC = join(SRC, 'nhac');
const PORT = +(process.env.PORT || 8686);
const LOAI = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8' };
const DUOI_ANH = ['.jpg', '.jpeg', '.png', '.webp'], DUOI_NHAC = ['.mp3', '.m4a', '.wav', '.ogg'];
const MA = /^[a-z0-9][a-z0-9-]{1,59}$/;

/* ---------- dựng lại khi có thay đổi ---------- */
const inCB = (cb) => cb.forEach((c) => console.warn('  ⚠ ' + c));
let canhBao = build();
inCB(canhBao);
let hen;
function dungLai() {
  clearTimeout(hen);
  hen = setTimeout(() => { try { canhBao = build({ imLang: true }); console.log('↻ đã dựng lại'); inCB(canhBao); } catch (e) { console.error(e.message); } }, 250);
}
for (const d of ['src', 'du-lieu']) watch(join(GOC, d), { recursive: true }, dungLai);

/* ---------- tiện ích ---------- */
const json = (res, ma, obj) => { res.writeHead(ma, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const laMayNay = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
function docThan(req, gioiHan) {
  return new Promise((ok, loi) => {
    const ds = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > gioiHan) { loi(new Error('File quá lớn.')); req.destroy(); } else ds.push(c); });
    req.on('end', () => ok(Buffer.concat(ds))); req.on('error', loi);
  });
}
function tenFile(s, duoiHopLe) {
  const ten = String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9._-]+/g, '-').replace(/^[-.]+/, '').slice(-80);
  return duoiHopLe.includes(extname(ten)) ? ten : null;
}

/* ---------- API (chỉ máy này) ---------- */
async function api(req, res, url) {
  if (!laMayNay(req)) return json(res, 403, { ok: false, loi: 'Chỉ dùng được trên máy chạy server.' });
  const p = url.pathname, m = p.match(/^\/api\/thiep\/([^/]+)$/);

  if (p === '/api/thong-tin') {
    const ip = Object.values(networkInterfaces()).flat().filter((x) => x && x.family === 'IPv4' && !x.internal).map((x) => x.address);
    return json(res, 200, { ok: true, port: PORT, ip, canhBao });
  }
  if (p === '/api/thiep' && req.method === 'GET') {
    const ds = [];
    for (const f of (await readdir(DS_THIEP)).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
      try {
        const d = JSON.parse(await readFile(join(DS_THIEP, f), 'utf8')), s = await stat(join(DS_THIEP, f));
        const chinh = (d.suKien || []).find((x) => x.chinh) || (d.suKien || []).slice(-1)[0] || {};
        ds.push({ id: f.slice(0, -5), mau: d.mau, chuRe: d.chuRe?.ten, coDau: d.coDau?.ten, ngay: chinh.thoiGian || '', sua: s.mtimeMs });
      } catch { ds.push({ id: f.slice(0, -5), loi: true }); }
    }
    return json(res, 200, { ok: true, ds: ds.sort((a, b) => b.sua - a.sua) });
  }
  if (m) {
    const id = m[1], f = join(DS_THIEP, id + '.json');
    if (!MA.test(id)) return json(res, 400, { ok: false, loi: 'Mã thiệp chỉ gồm chữ thường không dấu, số, gạch ngang (2–60 ký tự).' });
    if (req.method === 'GET') {
      if (!existsSync(f)) return json(res, 404, { ok: false, loi: 'Không tìm thấy thiệp.' });
      return json(res, 200, { ok: true, duLieu: JSON.parse(await readFile(f, 'utf8')) });
    }
    if (req.method === 'PUT') {
      if (url.searchParams.get('moi') === '1' && existsSync(f)) return json(res, 409, { ok: false, loi: 'Mã thiệp đã tồn tại.' });
      let d;
      try { d = JSON.parse((await docThan(req, 2e6)).toString('utf8')); } catch { return json(res, 400, { ok: false, loi: 'Dữ liệu không hợp lệ.' }); }
      d.id = id;
      await writeFile(f, JSON.stringify(d, null, 2) + '\n');
      return json(res, 200, { ok: true });
    }
  }
  if (p === '/api/tai-len' && req.method === 'POST') { // ảnh, nhạc riêng của một thiệp
    const id = url.searchParams.get('id') || '', ten = tenFile(url.searchParams.get('ten'), [...DUOI_ANH, ...DUOI_NHAC]);
    if (!MA.test(id) || !ten) return json(res, 400, { ok: false, loi: 'Tên file hoặc mã thiệp không hợp lệ.' });
    const buf = await docThan(req, 25e6).catch((e) => e);
    if (buf instanceof Error) return json(res, 413, { ok: false, loi: buf.message });
    await mkdir(join(SRC, 'anh', id), { recursive: true });
    await writeFile(join(SRC, 'anh', id, ten), buf);
    return json(res, 200, { ok: true, duongDan: `/anh/${id}/${ten}`, kb: Math.round(buf.length / 1024) });
  }
  if (p === '/api/nhac' && req.method === 'GET') { // thư viện nhạc dùng chung
    await mkdir(NHAC, { recursive: true });
    const ds = [];
    for (const f of (await readdir(NHAC)).filter((x) => DUOI_NHAC.includes(extname(x).toLowerCase()))) {
      ds.push({ ten: f.replace(/\.[^.]+$/, '').replace(/-/g, ' '), duongDan: '/nhac/' + f, kb: Math.round((await stat(join(NHAC, f))).size / 1024) });
    }
    ds.push({ ten: 'Nhạc demo (tự tổng hợp)', duongDan: '/assets/demo/nhac-demo.wav', kb: 821 });
    return json(res, 200, { ok: true, ds });
  }
  if (p === '/api/nhac' && req.method === 'POST') {
    const ten = tenFile(url.searchParams.get('ten'), DUOI_NHAC);
    if (!ten) return json(res, 400, { ok: false, loi: 'Chỉ nhận file .mp3, .m4a, .wav, .ogg.' });
    const buf = await docThan(req, 25e6).catch((e) => e);
    if (buf instanceof Error) return json(res, 413, { ok: false, loi: buf.message });
    await mkdir(NHAC, { recursive: true });
    await writeFile(join(NHAC, ten), buf);
    return json(res, 200, { ok: true, duongDan: '/nhac/' + ten });
  }
  return json(res, 404, { ok: false, loi: 'Không có API này.' });
}

/* ---------- file tĩnh: public/ trước, sau đó src/ (bảng điều khiển, ảnh vừa tải lên, thư viện nhạc) ---------- */
async function timFile(goc, p) {
  let f = join(goc, p);
  if (!f.startsWith(goc) || /[\\/]_goc([\\/]|$)/.test(f)) return null;
  const s = await stat(f).catch(() => null);
  if (s?.isDirectory()) { f = join(f, 'index.html'); return existsSync(f) ? f : null; }
  return s ? f : null;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const p = posix.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    const s = (await stat(join(RA, p)).catch(() => null)) || (await stat(join(SRC, p)).catch(() => null));
    if (s?.isDirectory() && !p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + url.search }); return res.end(); }
    const f = (await timFile(RA, p)) || (await timFile(SRC, p));
    if (!f) throw 0;
    res.writeHead(200, { 'Content-Type': LOAI[extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(f));
  } catch (e) {
    if (e && e.message) console.error(e.message);
    if (res.headersSent) return;
    // giống GitHub Pages: trang không có thì trả public/404.html (chuyển /t/<mã>/ sang /t/?id=<mã>)
    const t404 = join(RA, '404.html');
    if (existsSync(t404)) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(await readFile(t404)); }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Không tìm thấy trang.');
  }
}).listen(PORT, () => console.log(`Đang chạy: http://localhost:${PORT}   Bảng điều khiển: http://localhost:${PORT}/quan-tri/   (Ctrl+C để dừng)`));
