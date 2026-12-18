// Máy chủ giả chạy apps-script/Code.gs trên máy (cổng 8687) để thử giao diện mà không ghi vào Google Sheet thật.
// Mật khẩu quản trị: matkhau123. Mã đăng nhập Google giả: "gia:<email>". Chạy: node scripts/may-chu-gia.mjs
import { createServer } from 'node:http';
import { taoMoiTruong } from './gia-lap-apps-script.mjs';

const { g, pr } = taoMoiTruong();
pr.set('MK_QUAN_TRI', 'muoi:' + g.bam('muoi' + 'matkhau123'));
// thanh toán giả: tài khoản và khoá SePay giả; /__tien-vao?ma=TCV...&tien=... giả lập khách chuyển khoản
[['SEPAY_TOKEN', 'SP-DUNG'], ['TT_BANK', 'MB'], ['TT_STK', '0123456789'], ['TT_CHU', 'NGUYEN VAN A'], ['TT_KHOA_WEBHOOK', 'kw']].forEach(([k, v]) => pr.set(k, v));
g.UrlFetchApp.gdSePay = [];
const CONG = Number(process.env.CONG || 8687);
createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Headers': '*' }); return res.end(); }
  const tra = (o) => { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(o.noiDung); };
  if (url.pathname === '/__tien-vao') {
    const ds = g.UrlFetchApp.gdSePay;
    ds.push({ id: 10000 + ds.length, account_number: '0123456789', amount_in: String(Number(url.searchParams.get('tien')) || 0), transaction_content: 'CK ' + String(url.searchParams.get('ma') || '') });
    res.writeHead(200); return res.end(JSON.stringify({ ok: true }));
  }
  if (url.pathname === '/__het-han-thu') { // chỉ có ở máy chủ giả: cho thiệp dùng thử hết hạn (đặt han_thu về hôm kia) để thử giao diện
    const d = g.timDong(String(url.searchParams.get('id') || ''));
    if (d && d.goi === 'thu') g.trang('QuanLy').getRange(d.dong, 10).setValue(new Date(Date.now() - 2 * 864e5));
    res.writeHead(200); return res.end(JSON.stringify({ ok: !!(d && d.goi === 'thu') }));
  }
  if (req.method === 'POST') {
    let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => tra(g.doPost({ postData: { contents: b } })));
  } else tra(g.doGet({ parameter: Object.fromEntries(url.searchParams) }));
}).listen(CONG, '127.0.0.1', () => console.log('Máy chủ giả: http://127.0.0.1:' + CONG));
