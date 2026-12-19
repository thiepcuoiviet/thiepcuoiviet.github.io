// Tạo ảnh thumbnail khi gửi link thiệp online: chụp màn bìa của thiệp (tên cô dâu chú rể, ngày, mẫu) khổ 1200×630.
// Chạy sau build.mjs (GitHub Actions có sẵn google-chrome):  node scripts/chup-chia-se.mjs
// Ảnh đã có trên trang thật (cùng mã băm) thì tải về dùng lại, không chụp lại.
import { readFileSync, writeFileSync, existsSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, dirname, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { bamOG } from './build.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const RA = join(GOC, 'public'), fileCS = join(GOC, 'du-lieu', 'chia-se.json');
const GOC_WEB = (process.env.DUONG_DAN_GOC || '').replace(/\/$/, '');
const WEB = (process.env.DIA_CHI_WEB || '').replace(/\/$/, '');
const CHROME = process.env.CHROME || 'google-chrome';
if (!existsSync(fileCS)) { console.log('Không có thiệp online, bỏ qua chụp ảnh chia sẻ.'); process.exit(0); }
const ds = JSON.parse(readFileSync(fileCS, 'utf8')).filter((og) => og && og.t && existsSync(join(RA, 't', String(og.id), 'index.html')));

const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const may = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (GOC_WEB && p.startsWith(GOC_WEB)) p = p.slice(GOC_WEB.length) || '/';
  if (p.includes('..')) { res.writeHead(400); return res.end(); }
  let f = join(RA, p); if (p.endsWith('/')) f = join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': LOAI[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
});
await new Promise((ok) => may.listen(0, '127.0.0.1', ok));
const cong = may.address().port;

// chạy bất đồng bộ: máy chủ tĩnh ở trên cùng tiến trình phải trả file cho Chrome trong lúc chờ
// khổ chụp: 800×420 phóng 1,5 lần (= 1200×630, chữ to rõ khi Zalo thu nhỏ); mẫu phong bì Đỏ Đỏ cao hơn nên chụp 1200×630 không phóng
const KHO = { 'do-do': ['1200,630', '1'] }, KHO_MAC_DINH = ['800,420', '1.5'];
async function chrome(them, url, mau) {
  const [cua, ty] = KHO[mau] || KHO_MAC_DINH;
  const hs = mkdtempSync(join(tmpdir(), 'chup-'));
  try {
    return (await promisify(execFile)(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-sandbox', '--user-data-dir=' + hs,
      '--window-size=' + cua, '--force-device-scale-factor=' + ty, '--virtual-time-budget=10000', '--force-prefers-reduced-motion', ...them, url],
      { timeout: 60000, maxBuffer: 20e6 })).stdout;
  } finally { rmSync(hs, { recursive: true, force: true }); }
}
const coConvert = (() => { try { execFileSync('convert', ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } })();

let dungLai = 0, chup = 0, loi = 0;
for (const og of ds) {
  const thu = join(RA, 't', og.id), ten = 'anh-' + bamOG(og), jpg = join(thu, ten + '.jpg');
  // 1. dùng lại ảnh đã có trên trang thật
  if (WEB) {
    try {
      const r = await fetch(`${WEB}/t/${og.id}/${ten}.jpg`);
      if (r.ok && /image/.test(r.headers.get('content-type') || '')) { writeFileSync(jpg, Buffer.from(await r.arrayBuffer())); dungLai++; continue; }
      const r2 = await fetch(`${WEB}/t/${og.id}/${ten}.png`);
      if (r2.ok && /image/.test(r2.headers.get('content-type') || '')) {
        writeFileSync(join(thu, ten + '.png'), Buffer.from(await r2.arrayBuffer()));
        const h = join(thu, 'index.html'); writeFileSync(h, readFileSync(h, 'utf8').split(ten + '.jpg').join(ten + '.png')); dungLai++; continue;
      }
    } catch {}
  }
  // 2. chụp màn bìa (chỉ khi thiệp mở được: có phần .bia, không phải thông báo lỗi/hết hạn)
  const url = `http://127.0.0.1:${cong}${GOC_WEB}/t/${og.id}/`;
  try {
    const dom = await chrome(['--dump-dom'], url, og.mau);
    if (!/class="bia[\s"]/.test(dom)) throw new Error('thiệp không mở được');
    const png = join(thu, ten + '.png');
    await chrome(['--screenshot=' + png], url, og.mau);
    if (coConvert) { execFileSync('convert', [png, '-strip', '-quality', '85', jpg]); rmSync(png); }
    else { // không có ImageMagick: dùng ảnh PNG
      const h = join(thu, 'index.html'); writeFileSync(h, readFileSync(h, 'utf8').split(ten + '.jpg').join(ten + '.png'));
    }
    chup++;
  } catch (e) {
    copyFileSync(join(RA, 'assets', 'chia-se-chung.jpg'), jpg); loi++;
    console.log(`  ${og.id}: dùng ảnh chung (${e.message.split('\n')[0]})`);
  }
}
may.close();
console.log(`Ảnh chia sẻ: chụp ${chup}, dùng lại ${dungLai}, ảnh chung ${loi}.`);
