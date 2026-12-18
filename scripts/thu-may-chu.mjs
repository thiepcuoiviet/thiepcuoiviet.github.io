// Chạy thử máy chủ Apps Script (apps-script/Code.gs) trên máy, không cần Google: giả lập Sheets, Drive, Cache, Lock,
// Properties và kiểm tra mã đăng nhập Google. Chạy: node scripts/thu-may-chu.mjs
import { taoMoiTruong } from './gia-lap-apps-script.mjs';

let dat = 0, truot = 0;
function kt(ten, dk, chiTiet) { if (dk) { dat++; } else { truot++; console.log('✘ ' + ten + (chiTiet !== undefined ? ' → ' + JSON.stringify(chiTiet) : '')); } }

// ---------- dùng thử bằng Google ----------
{
  const { post, get, maGoogle, so, g, pr } = taoMoiTruong();
  const tk = maGoogle('khach@gmail.com');
  let r = post({ loai: 'dangNhapGoogle', token: tk });
  kt('đăng nhập Google', r.ok && r.email === 'khach@gmail.com' && r.thiep.length === 0 && r.conLuotThu === 3, r);
  kt('mã Google sai bị từ chối', !post({ loai: 'dangNhapGoogle', token: 'gia' }).ok);
  kt('mã Google sai ứng dụng', !post({ loai: 'dangNhapGoogle', token: maGoogle('a@gmail.com', { aud: 'khac' }) }).ok);
  kt('mã Google hết hạn', !post({ loai: 'dangNhapGoogle', token: maGoogle('a@gmail.com', { exp: '100' }) }).ok);
  kt('Gmail chưa xác minh', !post({ loai: 'dangNhapGoogle', token: maGoogle('a@gmail.com', { email_verified: 'false' }) }).ok);
  const lanGoi = g.UrlFetchApp.soLan; post({ loai: 'dangNhapGoogle', token: tk });
  kt('mã Google đã kiểm tra được nhớ đệm', g.UrlFetchApp.soLan === lanGoi);

  r = post({ loai: 'dungThu', token: tk, chuRe: 'Minh Khang', coDau: 'Ngọc Hân', mau: 'do-do' });
  kt('tạo thiệp dùng thử', r.ok && r.id && r.khoa && r.soNgayThu === 7, r);
  const t1 = r;
  const dong = so.QuanLy.find((x) => x[0] === t1.id);
  kt('thiệp thử ghi goi=thu, Gmail chủ, hạn', dong[7] === 'thu' && dong[8] === 'khach@gmail.com' && Object.prototype.toString.call(dong[9]) === '[object Date]', dong.slice(6));
  kt('thiệp thử không tạo Google Sheet riêng', !dong[6]);
  kt('thiệp thử dùng mẫu khách chọn', JSON.parse(dong[4]).mau === 'do-do');
  r = get({ action: 'thiep', id: t1.id });
  kt('xem thiệp thử có cờ thu', r.ok && r.thu === true && r.hanThu, r);
  r = get({ action: 'kiemtra', id: t1.id, khoa: t1.khoa });
  kt('kiểm tra mã sửa trả gói', r.ok && r.goi === 'thu' && r.tenGoi === 'Dùng thử' && !r.hetHanThu, r);
  kt('lưu thiệp thử', post({ loai: 'luuThiep', id: t1.id, khoa: t1.khoa, duLieu: { chuRe: { ten: 'A' }, coDau: { ten: 'B' } } }).ok);
  const anh = (n) => Array.from({ length: n }, (_, i) => 'https://anh/' + i + '.jpg');
  post({ loai: 'luuThiep', id: t1.id, khoa: t1.khoa, duLieu: { chuRe: { ten: 'A' }, coDau: { ten: 'B' }, anh: { bia: 'b.jpg', album: anh(12) },
    chuyenTinhYeu: anh(10).map((a, i) => ({ tieuDe: 'Mốc ' + i, anh: a })) } });
  const luuThu = JSON.parse(so.QuanLy.find((x) => x[0] === t1.id)[4]);
  kt('bản thử: album tối đa 8 ảnh', luuThu.anh.album.length === 8 && luuThu.anh.bia === 'b.jpg', luuThu.anh);
  kt('bản thử: chuyện tình yêu tối đa 8 ảnh, giữ chữ', luuThu.chuyenTinhYeu.filter((c) => c.anh).length === 8 && luuThu.chuyenTinhYeu.length === 10, luuThu.chuyenTinhYeu.map((c) => !!c.anh));
  post({ loai: 'luuThiep', id: t1.id, khoa: t1.khoa, duLieu: { chuRe: { ten: 'A' }, coDau: { ten: 'B' } } });
  kt('khách mời xác nhận trên thiệp thử', post({ loai: 'rsvp', id: t1.id, ten: 'Khách', thamDu: 'co' }).ok);
  r = post({ loai: 'dangNhapGoogle', token: tk });
  kt('đăng nhập lại thấy thiệp của mình', r.thiep.length === 1 && r.thiep[0].id === t1.id && r.thiep[0].khoa === t1.khoa && r.conLuotThu === 2, r);
  kt('Gmail khác không thấy thiệp', post({ loai: 'dangNhapGoogle', token: maGoogle('nguoikhac@gmail.com') }).thiep.length === 0);
  post({ loai: 'dungThu', token: tk }); post({ loai: 'dungThu', token: tk });
  r = post({ loai: 'dungThu', token: tk });
  kt('tối đa 3 thiệp thử mỗi Gmail', !r.ok && /tối đa 3/.test(r.loi), r);
  const ten2 = JSON.parse(so.QuanLy[so.QuanLy.length - 1][4]);
  kt('để trống tên thì dùng tên tạm', ten2.chuRe.ten === 'Chú rể' && ten2.coDau.ten === 'Cô dâu');

  // hết hạn dùng thử
  dong[9] = new Date(Date.now() - 2 * 86400e3);
  r = get({ action: 'thiep', id: t1.id });
  kt('hết hạn: khách mời không mở được thiệp', !r.ok && /tạm khoá do hết hạn dùng thử/.test(r.loi), r);
  r = get({ action: 'thiep', id: t1.id, khoa: t1.khoa });
  kt('hết hạn: chủ thiệp vẫn mở được để kích hoạt', r.ok && r.thu, r);
  r = get({ action: 'kiemtra', id: t1.id, khoa: t1.khoa });
  kt('hết hạn: kiểm tra báo hetHanThu', r.ok && r.hetHanThu === true, r);
  kt('hết hạn: không nhận xác nhận tham dự', !post({ loai: 'rsvp', id: t1.id, ten: 'Khách', thamDu: 'co' }).ok);
  kt('hết hạn: lời chúc trả rỗng', get({ action: 'luubut', id: t1.id }).duLieu.length === 0);

  // gia hạn ở trang quản trị
  g.datMatKhauQuanTri = undefined;
  const muoi = 'muoi1234'; pr.set('MK_QUAN_TRI', muoi + ':' + g.bam(muoi + 'matkhau123'));
  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'giaHanThu', id: t1.id, soNgay: 5 });
  kt('quản trị gia hạn dùng thử', r.ok && r.hanThu, r);
  kt('gia hạn xong khách mời mở lại được', get({ action: 'thiep', id: t1.id }).ok);
  kt('gia hạn sai số ngày', !post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'giaHanThu', id: t1.id, soNgay: 0 }).ok);

  // kích hoạt gói
  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'nang-cao', ghiChu: 'Khách thử' } });
  kt('cấp mã theo gói', r.ok && r.goi === 'nang-cao' && /Nâng Cao/.test(r.tin) && /Kích hoạt gói/.test(r.tin), r);
  const maNC = r.ma;
  kt('cấp mã gói sai', !post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'vip' } }).ok);
  r = post({ loai: 'kichHoat', id: t1.id, khoa: 'sai', ma: maNC });
  kt('kích hoạt sai mã sửa', !r.ok);
  r = post({ loai: 'kichHoat', id: t1.id, khoa: t1.khoa, ma: 'TC-KHONGCO' });
  kt('kích hoạt mã không có', !r.ok && /không đúng/.test(r.loi), r);
  r = post({ loai: 'kichHoat', id: t1.id, khoa: t1.khoa, ma: maNC.toLowerCase() });
  kt('kích hoạt gói Nâng Cao', r.ok && r.goi === 'nang-cao' && r.tenGoi === 'Nâng Cao' && r.coSheet, r);
  const dongSau = so.QuanLy.find((x) => x[0] === t1.id);
  kt('sau kích hoạt: goi, xoá hạn thử, có Sheet riêng', dongSau[7] === 'nang-cao' && dongSau[9] === '' && dongSau[6], dongSau.slice(6));
  const mkDong = so.MaKhach.find((x) => x[0] === maNC);
  kt('mã ghi thiệp đã dùng và Gmail chủ', mkDong[4] === t1.id && mkDong[2] === 'khach@gmail.com' && mkDong[6] === 'A', mkDong);
  r = get({ action: 'thiep', id: t1.id });
  kt('thiệp đã kích hoạt không còn cờ thu', r.ok && r.thu === false, r);
  post({ loai: 'luuThiep', id: t1.id, khoa: t1.khoa, duLieu: { chuRe: { ten: 'A' }, coDau: { ten: 'B' }, anh: { album: Array.from({ length: 15 }, (_, i) => 'x' + i) } } });
  kt('đã mua gói: không giới hạn 8 ảnh', JSON.parse(so.QuanLy.find((x) => x[0] === t1.id)[4]).anh.album.length === 15);
  kt('kích hoạt lần hai bị chặn', !post({ loai: 'kichHoat', id: t1.id, khoa: t1.khoa, ma: maNC }).ok);
  const t2 = post({ loai: 'dangNhapGoogle', token: tk }).thiep.find((t) => t.goi === 'thu');
  r = post({ loai: 'kichHoat', id: t2.id, khoa: t2.khoa, ma: maNC });
  kt('mã đã dùng không kích hoạt thiệp khác', !r.ok && /thiệp khác/.test(r.loi), r);
  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'co-ban' } });
  post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'suaMa', ma: r.ma, duLieu: { duocDung: false } });
  kt('mã đang khoá không kích hoạt được', !post({ loai: 'kichHoat', id: t2.id, khoa: t2.khoa, ma: r.ma }).ok);
  kt('khoá mã của thiệp đã kích hoạt thì khoá thiệp', (post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'suaMa', ma: maNC, duLieu: { duocDung: false } }), !get({ action: 'thiep', id: t1.id }).ok));
  post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'suaMa', ma: maNC, duLieu: { duocDung: true } });

  // đánh giá
  r = post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'danh-gia', sao: 4, thich: ['Mẫu thiệp đẹp', 'Dễ sử dụng'], canCai: ['Thêm mẫu thiệp'], noiDung: '=HYPERLINK("x")' });
  kt('gửi đánh giá', r.ok, r);
  const dg = so.DanhGia[so.DanhGia.length - 1];
  kt('đánh giá ghi đủ cột, chống công thức', dg[1] === t2.id && dg[2] === 'khach@gmail.com' && dg[3] === 'Đánh giá' && dg[4] === 4 && dg[5] === 'Mẫu thiệp đẹp, Dễ sử dụng' && dg[7].startsWith("'") && dg[8] === 'Dùng thử', dg);
  kt('góp ý không sao', post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'gop-y', noiDung: 'Thêm nhạc' }).ok);
  kt('lý do chưa mua', post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'ly-do', canCai: ['Giá cao'] }).ok);
  kt('đánh giá rỗng bị từ chối', !post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'gop-y' }).ok);
  kt('đánh giá sai mã sửa', !post({ loai: 'danhGia', id: t2.id, khoa: 'x', kieu: 'gop-y', noiDung: 'a' }).ok);
  kt('đánh giá sai loại', !post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'khac', noiDung: 'a' }).ok);
  for (let i = 0; i < 8; i++) post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'gop-y', noiDung: 'n' + i });
  kt('giới hạn 10 đánh giá mỗi giờ', !post({ loai: 'danhGia', id: t2.id, khoa: t2.khoa, kieu: 'gop-y', noiDung: 'x' }).ok);

  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'ds' });
  const thT1 = r.thiep.find((t) => t.id === t1.id), thT2 = r.thiep.find((t) => t.id === t2.id);
  kt('quản trị: ds có gói, Gmail chủ, hạn thử', thT1.goi === 'nang-cao' && thT2.goi === 'thu' && thT2.gmailChu === 'khach@gmail.com' && thT2.hanThu, { thT1, thT2 });
  kt('quản trị: ds mã có gói', r.ma.find((m) => m.ma === maNC).goi === 'nang-cao');
  kt('quản trị: ds đánh giá mới nhất trước', r.danhGia.length === 10 && r.danhGia[0].loai === 'Góp ý' && r.danhGia[r.danhGia.length - 1].sao === 4, r.danhGia.length);
  kt('quản trị: số ngày thử', r.soNgayThu === 7);
  kt('sửa gói mã chưa dùng', post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'suaMa', ma: r.ma[0].ma, duLieu: { goi: 'cao-cap' } }).ok);
  kt('không sửa gói mã đã dùng', !post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'suaMa', ma: maNC, duLieu: { goi: 'cao-cap' } }).ok);

  // chưa bật đăng nhập Google
  pr.delete('GOOGLE_CLIENT_ID');
  r = post({ loai: 'dungThu', token: tk });
  kt('chưa có Client ID thì tắt dùng thử', !r.ok && /chưa bật/.test(r.loi), r);
}

// ---------- luồng cũ vẫn chạy ----------
{
  const { post, get, so, pr, g } = taoMoiTruong();
  const muoi = 'm2'; pr.set('MK_QUAN_TRI', muoi + ':' + g.bam(muoi + 'matkhau123'));
  let r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { chuRe: 'An', coDau: 'Bình', goi: 'co-ban' } });
  const ma = r.ma;
  r = post({ loai: 'taoThiep', maCuaHang: ma });
  kt('tạo thiệp bằng mã như cũ', r.ok && r.id, r);
  const dong = so.QuanLy.find((x) => x[0] === r.id);
  kt('thiệp tạo bằng mã mang gói của mã, có Sheet riêng', dong[7] === 'co-ban' && dong[6] && !dong[9], dong.slice(6));
  const k = get({ action: 'kiemtra', id: r.id, khoa: r.khoa });
  kt('kiểm tra thiệp gói Cơ Bản', k.ok && k.goi === 'co-ban' && !k.thu && k.tenGoi === 'Cơ Bản', k);
  kt('xem thiệp gói không có cờ thu', get({ action: 'thiep', id: r.id }).thu === false);
  kt('mã đã dùng không tạo lần hai', !post({ loai: 'taoThiep', maCuaHang: ma }).ok);
  // thiệp cũ (chưa có cột goi) vẫn mở bình thường
  so.QuanLy.push(['thiep-cu', 'k1', 'X & Y', new Date(), JSON.stringify({ chuRe: { ten: 'X' }, coDau: { ten: 'Y' } }), new Date(), '']);
  const c = get({ action: 'kiemtra', id: 'thiep-cu', khoa: 'k1' });
  kt('thiệp cũ: gói Đầy đủ, không phải dùng thử', c.ok && c.goi === '' && c.tenGoi === 'Đầy đủ' && !c.thu, c);
  kt('thiệp cũ: xem được', get({ action: 'thiep', id: 'thiep-cu' }).ok);
  kt('thiệp cũ: nhận xác nhận', post({ loai: 'rsvp', id: 'thiep-cu', ten: 'Z', thamDu: 'co' }).ok);
  kt('thiệp cũ không kích hoạt lại được', !post({ loai: 'kichHoat', id: 'thiep-cu', khoa: 'k1', ma }).ok);
  kt('tiêu đề QuanLy có cột mới', so.QuanLy[0].slice(7).join() === 'goi,gmail_chu,han_thu', so.QuanLy[0]);
}

// ---------- thông báo Telegram ----------
{
  const { post, g, pr, maGoogle } = taoMoiTruong();
  const tin = () => g.UrlFetchApp.tinTG;
  const tk = maGoogle('moi@gmail.com');
  post({ loai: 'dungThu', token: tk });
  kt('chưa cài Telegram thì không gửi', tin().length === 0);
  // cài: token sai, chưa có tin /start, rồi đúng
  kt('token sai định dạng', /định dạng/.test(g.timChatTelegram('abc').loi));
  kt('token không đúng', /không đúng/.test(g.timChatTelegram('123456789:' + 'x'.repeat(35)).loi));
  const TK = 'TK-DUNG';
  g.timChatTelegram = ((goc) => (t) => goc(t === TK ? TK : t))(g.timChatTelegram);
  pr.set('TG_TOKEN', TK); pr.set('TG_CHAT', '777');
  g.UrlFetchApp.capNhatTG = [{ message: { chat: { id: 777, type: 'private', first_name: 'Thành' } } }];
  const tim = g.UrlFetchApp.fetch('https://api.telegram.org/bot' + TK + '/getUpdates', {});
  kt('getUpdates giả lập trả chat', JSON.parse(tim.getContentText()).result[0].message.chat.id === 777);
  const tk2 = maGoogle('khachmoi@gmail.com', { name: 'Hà' });
  post({ loai: 'dangNhapGoogle', token: tk2 });
  kt('báo khách mới đăng nhập Google', tin().length === 1 && /đăng nhập Google/.test(tin()[0].text) && /khachmoi@gmail.com/.test(tin()[0].text) && tin()[0].chat_id === '777', tin());
  post({ loai: 'dangNhapGoogle', token: tk2 });
  kt('không báo lặp khi đăng nhập lại', tin().length === 1);
  const t = post({ loai: 'dungThu', token: tk2, chuRe: 'Tuấn', coDau: 'Lan' });
  const m = tin()[tin().length - 1].text;
  kt('báo thiệp dùng thử mới', /Thiệp dùng thử mới/.test(m) && /Tuấn & Lan/.test(m) && m.indexOf(t.id) > 0 && /\d{2}\/\d{2}\/\d{4}/.test(m), m);
  kt('đã có thiệp thì đăng nhập không báo', (post({ loai: 'dangNhapGoogle', token: maGoogle('khachmoi@gmail.com') }), tin().length === 2));
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  const ma = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'cao-cap' } }).ma;
  post({ loai: 'kichHoat', id: t.id, khoa: t.khoa, ma });
  const m2 = tin()[tin().length - 1].text;
  kt('báo kích hoạt gói', /Kích hoạt gói Cao Cấp/.test(m2) && m2.indexOf(ma) > 0 && /khachmoi@gmail.com/.test(m2), m2);
  const ma2 = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'co-ban', chuRe: 'A', coDau: 'B' } }).ma;
  post({ loai: 'taoThiep', maCuaHang: ma2 });
  const m3 = tin()[tin().length - 1].text;
  kt('báo tạo thiệp bằng mã', /tạo bằng mã/.test(m3) && m3.indexOf(ma2) > 0 && /Cơ Bản/.test(m3), m3);
  post({ loai: 'lienHe', ten: 'Nguyễn Thu Hà', lienLac: '0912345678', chuDe: 'Đặt thiệp — Gói Nâng Cao', loiNhan: 'Gói: Gói Nâng Cao\nNgày cưới: 20/01/2027' });
  const m4 = tin()[tin().length - 1].text;
  kt('báo yêu cầu đặt thiệp', /^Yêu cầu đặt thiệp mới/.test(m4) && /Nguyễn Thu Hà/.test(m4) && /0912345678/.test(m4) && /Ngày cưới: 20\/01\/2027/.test(m4), m4);
  post({ loai: 'lienHe', ten: 'Minh', lienLac: 'minh@gmail.com', chuDe: 'Hỏi giá', loiNhan: 'Cho tôi hỏi giá gói cao cấp' });
  kt('báo lời nhắn liên hệ', /^Lời nhắn liên hệ mới/.test(tin()[tin().length - 1].text));
  const n = tin().length; post({ loai: 'lienHe', website: 'spam', ten: 'Bot', lienLac: 'x', chuDe: 'y', loiNhan: 'zzzzzzzzzzzz' });
  kt('ô bẫy không báo', tin().length === n);
  pr.set('TG_TOKEN', 'sai'); 
  kt('Telegram lỗi không làm hỏng việc chính', post({ loai: 'lienHe', ten: 'Minh', lienLac: 'a@b.co', chuDe: 'Hỏi', loiNhan: 'Nội dung đủ dài' }).ok);
}

console.log((truot ? '✘' : '✔') + ' ' + dat + ' đạt, ' + truot + ' trượt');
process.exit(truot ? 1 : 0);
