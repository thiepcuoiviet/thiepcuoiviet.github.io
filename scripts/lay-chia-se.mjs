// Lấy tiêu đề, mô tả, ảnh chia sẻ của các thiệp online từ Apps Script, ghi du-lieu/chia-se.json để build.mjs sinh trang /t/<mã>/.
// Chạy trong GitHub Actions: GITHUB_TOKEN của lần chạy dùng để Apps Script xác nhận đúng kho cửa hàng.
//   GITHUB_TOKEN=... node scripts/lay-chia-se.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const api = process.env.API_URL || JSON.parse(readFileSync(join(GOC, 'du-lieu', 'cau-hinh.json'), 'utf8')).apiUrl;
const tk = process.env.GITHUB_TOKEN;
if (!api || !tk) { console.log('Bỏ qua trang chia sẻ: thiếu apiUrl hoặc GITHUB_TOKEN.'); process.exit(0); }
try {
  const r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ loai: 'dsChiaSe', ghToken: tk }), redirect: 'follow' });
  const j = await r.json();
  if (!j.ok || !Array.isArray(j.ds)) { console.log('Bỏ qua trang chia sẻ: ' + (j.loi || 'máy chủ trả lỗi') + ' (độ dài mã: ' + tk.length + ')'); process.exit(0); }
  j.ds.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  writeFileSync(join(GOC, 'du-lieu', 'chia-se.json'), JSON.stringify(j.ds));
  console.log(`Đã lấy ${j.ds.length} thiệp online.`);
} catch (e) { console.log('Bỏ qua trang chia sẻ: ' + e.message); }
