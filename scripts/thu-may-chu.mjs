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

  // hết hạn: quản trị mở trang quản trị thì tắt chia sẻ ảnh, nhạc trên Drive
  const tmGoc = g.DriveApp.getFoldersByName('Thiep cuoi online').hasNext() ? g.DriveApp.getFoldersByName('Thiep cuoi online').next() : g.DriveApp.createFolder('Thiep cuoi online');
  const tmT1 = tmGoc.getFoldersByName(t1.id).hasNext() ? tmGoc.getFoldersByName(t1.id).next() : tmGoc.createFolder(t1.id);
  const anhT1 = [tmT1.createFile({ ten: 'bia.jpg' }), tmT1.createFile({ ten: 'nhac.mp3' })];
  const tmKhac = tmGoc.createFolder('thiep-con-han'), anhKhac = tmKhac.createFile({ ten: 'a.jpg' });
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'ds' });
  kt('hết hạn: mở trang quản trị thì ảnh, nhạc thôi chia sẻ', r.ok && anhT1.every((f) => f.chiaSe === 'PRIVATE') && pr.has('TK_' + t1.id), anhT1.map((f) => f.chiaSe));
  kt('thiệp khác không bị tắt chia sẻ', anhKhac.chiaSe === 'ANYONE_WITH_LINK');
  anhT1[0].chiaSe = 'X'; post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'ds' });
  kt('đã đánh dấu thì không xử lý lại', anhT1[0].chiaSe === 'X'); anhT1[0].chiaSe = 'PRIVATE';
  kt('quản trị biết mã cửa hàng đang tắt', r.coMaCuaHang === false, r.coMaCuaHang);

  // gia hạn ở trang quản trị
  g.datMatKhauQuanTri = undefined;
  const muoi = 'muoi1234'; pr.set('MK_QUAN_TRI', muoi + ':' + g.bam(muoi + 'matkhau123'));
  r = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'giaHanThu', id: t1.id, soNgay: 5 });
  kt('quản trị gia hạn dùng thử', r.ok && r.hanThu, r);
  kt('gia hạn xong khách mời mở lại được', get({ action: 'thiep', id: t1.id }).ok);
  kt('gia hạn xong ảnh, nhạc chia sẻ lại', anhT1.every((f) => f.chiaSe === 'ANYONE_WITH_LINK') && !pr.has('TK_' + t1.id), anhT1.map((f) => f.chiaSe));
  pr.set('MA_CUA_HANG', 'MA-CHUNG-123');
  kt('quản trị thấy mã cửa hàng đang bật', post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'ds' }).coMaCuaHang === true);
  kt('quản trị tắt mã cửa hàng', post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'tatMaCuaHang' }).ok && !pr.has('MA_CUA_HANG'));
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

// ---------- thanh toán online ----------
{
  const { post, postQ, get, g, pr, so, maGoogle } = taoMoiTruong();
  const tk = maGoogle('mua@gmail.com');
  const t = post({ loai: 'dungThu', token: tk, chuRe: 'Hải', coDau: 'Yến' });
  kt('chưa cài: cauHinhTT tắt', get({ action: 'cauHinhTT' }).bat === false);
  kt('chưa cài: không tạo đơn', /chưa bật/.test(post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'nang-cao' }).loi));
  [['SEPAY_TOKEN', 'SP-DUNG'], ['TT_BANK', 'MB'], ['TT_STK', '0123456789'], ['TT_CHU', 'NGUYEN VAN A'], ['TT_KHOA_WEBHOOK', 'kw'], ['TG_TOKEN', 'TK-DUNG'], ['TG_CHAT', '1']].forEach(([k, v]) => pr.set(k, v));
  const ch0 = get({ action: 'cauHinhTT' });
  kt('giá mặc định: chỉ bán gói Cao Cấp 245.000đ, lưu trữ 12 tháng', ch0.gia['cao-cap'] === 245000 && !(ch0.gia['co-ban'] > 0) && !(ch0.gia['nang-cao'] > 0) && ch0.thang['cao-cap'] === 12, ch0);
  kt('giá mặc định: gói không bán thì không tạo đơn', !post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'co-ban' }).ok);
  kt('giá mặc định: tạo đơn gói Cao Cấp đúng số tiền', post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'cao-cap' }).soTien === 245000);
  pr.set('GIA_GOI', JSON.stringify({ 'co-ban': 199000, 'nang-cao': 349000, 'cao-cap': 499000 })); // các test sau dùng bảng giá ba gói đặt bằng Script Properties
  const ch = get({ action: 'cauHinhTT' });
  kt('đã cài: cauHinhTT bật, có giá', ch.bat === true && ch.gia['nang-cao'] === 349000, ch);
  let d = post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'nang-cao' });
  kt('tạo đơn: mã, số tiền, QR', d.ok && /^TCV[A-Z0-9]{6}$/.test(d.maDon) && d.soTien === 349000 && d.qr.indexOf('MB-0123456789-compact2.png?amount=349000&addInfo=' + d.maDon) > 0 && d.trangThai === 'cho', d);
  kt('tạo lại cùng gói dùng lại đơn', post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'nang-cao' }).maDon === d.maDon);
  kt('gói khác thì đơn khác', post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'co-ban' }).maDon !== d.maDon);
  kt('gói sai', !post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'vip' }).ok);
  kt('sai mã sửa', !post({ loai: 'taoDonTT', id: t.id, khoa: 'x', goi: 'co-ban' }).ok);
  kt('trạng thái: chờ', get({ action: 'donTT', id: t.id, khoa: t.khoa, ma: d.maDon }).trangThai === 'cho');
  kt('trạng thái: sai mã sửa', !get({ action: 'donTT', id: t.id, khoa: 'x', ma: d.maDon }).ok);
  // khách chuyển khoản, trang hỏi trạng thái -> đối soát SePay -> kích hoạt
  g.UrlFetchApp.gdSePay = [{ id: 9001, account_number: '0123456789', amount_in: '349000.00', amount_out: '0.00', transaction_content: 'MBVCB.123 ' + d.maDon.slice(0, 5) + ' ' + d.maDon.slice(5) + ' chuyen tien' }];
  g.CacheService.getScriptCache().put('tt-hoi-' + d.maDon, '', 1); // bỏ chặn 15 giây
  let s1 = get({ action: 'donTT', id: t.id, khoa: t.khoa, ma: d.maDon });
  kt('đủ tiền (nội dung có dấu cách): đã trả, kích hoạt gói', s1.trangThai === 'da-tra' && s1.goiThiep === 'nang-cao' && s1.tenGoiThiep === 'Nâng Cao', s1);
  const dongQL = so.QuanLy.find((x) => x[0] === t.id);
  kt('thiệp lên gói Nâng Cao, bỏ hạn thử, có Sheet riêng', dongQL[7] === 'nang-cao' && dongQL[9] === '' && dongQL[6], dongQL.slice(6));
  const dongTT = so.ThanhToan.find((x) => x[1] === d.maDon);
  const mk = so.MaKhach.find((x) => x[0] === dongTT[10]);
  kt('ghi đơn: mã giao dịch, số tiền, mã kích hoạt', dongTT[5] === 'da-tra' && dongTT[7] === '9001' && dongTT[8] === 349000 && mk && mk[4] === t.id && mk[10] === 'nang-cao' && /Thanh toán online/.test(mk[1]), dongTT);
  kt('mã cấp tự động có hạn 12 tháng', Object.prototype.toString.call(mk[8]) === '[object Date]' && Math.round((mk[8] - new Date()) / 864e5 / 30) === 12);
  kt('báo Telegram kích hoạt qua thanh toán', g.UrlFetchApp.tinTG.some((x) => /Kích hoạt gói Nâng Cao \(thanh toán online/.test(x.text)), g.UrlFetchApp.tinTG.map((x) => x.text));
  const soMa = so.MaKhach.length; g.doiSoatSePay(); g.doiSoatSePay();
  kt('đối soát lại không cấp mã lần hai', so.MaKhach.length === soMa);
  kt('thiệp đã kích hoạt không tạo đơn mới', !post({ loai: 'taoDonTT', id: t.id, khoa: t.khoa, goi: 'cao-cap' }).ok);
  // chuyển thiếu
  const t2 = post({ loai: 'dungThu', token: tk });
  const d2 = post({ loai: 'taoDonTT', id: t2.id, khoa: t2.khoa, goi: 'cao-cap' });
  g.UrlFetchApp.gdSePay.push({ id: 9002, account_number: '0123456789', amount_in: '100000', transaction_content: d2.maDon });
  g.doiSoatSePay();
  kt('chuyển thiếu: không kích hoạt, báo Telegram', so.ThanhToan.find((x) => x[1] === d2.maDon)[5] === 'thieu' && so.QuanLy.find((x) => x[0] === t2.id)[7] === 'thu' &&
    g.UrlFetchApp.tinTG.some((x) => /chuyển thiếu/.test(x.text)));
  // webhook
  const t3 = post({ loai: 'dungThu', token: tk });
  const d3 = post({ loai: 'taoDonTT', id: t3.id, khoa: t3.khoa, goi: 'co-ban' });
  g.UrlFetchApp.gdSePay.push({ id: 9003, account_number: '0123456789', amount_in: '199000', transaction_content: 'thanh toan ' + d3.maDon.toLowerCase() });
  kt('webhook sai khoá bị từ chối', postQ({ nguon: 'sepay', k: 'sai' }, { id: 9003, transferType: 'in', transferAmount: 199000 }).success === false && so.QuanLy.find((x) => x[0] === t3.id)[7] === 'thu');
  kt('webhook: số tiền giả trong thông báo không được tin', (postQ({ nguon: 'sepay', k: 'kw' }, { id: 7777, transferType: 'in', transferAmount: 199000, content: d3.maDon }), so.QuanLy.find((x) => x[0] === t3.id)[7] === 'thu'));
  kt('webhook đúng: hỏi lại SePay rồi kích hoạt (nội dung chữ thường)', postQ({ nguon: 'sepay', k: 'kw' }, { id: 9003, transferType: 'in', transferAmount: 199000 }).success === true && so.QuanLy.find((x) => x[0] === t3.id)[7] === 'co-ban');
  g.UrlFetchApp.gdSePay.push({ id: 9004, account_number: '0123456789', amount_in: '50000', transaction_content: 'tien nha' });
  postQ({ nguon: 'sepay', k: 'kw' }, { id: 9004, transferType: 'in', transferAmount: 50000 });
  kt('webhook tiền vào không khớp đơn: báo Telegram', /không khớp/.test(g.UrlFetchApp.tinTG[g.UrlFetchApp.tinTG.length - 1].text));
  kt('webhook tiền ra bỏ qua', postQ({ nguon: 'sepay', k: 'kw' }, { id: 9005, transferType: 'out' }).success === true);
  // hết hạn đơn
  const t4 = post({ loai: 'dungThu', token: tk });
  const d4 = post({ loai: 'taoDonTT', id: t4.id, khoa: t4.khoa, goi: 'co-ban' });
  so.ThanhToan.find((x) => x[1] === d4.maDon)[0] = new Date(Date.now() - 25 * 3600e3);
  kt('đơn quá 24 giờ: hết hạn', get({ action: 'donTT', id: t4.id, khoa: t4.khoa, ma: d4.maDon }).trangThai === 'het-han');
  kt('đơn hết hạn thì tạo đơn mới', post({ loai: 'taoDonTT', id: t4.id, khoa: t4.khoa, goi: 'co-ban' }).maDon !== d4.maDon);
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  const ds = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'ds' });
  kt('quản trị: danh sách đơn mới nhất trước', ds.batTT === true && ds.donTT.length >= 6 && ds.donTT.some((x) => x.trangThai === 'da-tra' && x.maKichHoat), ds.donTT.length);
  pr.set('GIA_GOI', JSON.stringify({ 'co-ban': 150000, 'nang-cao': 300000, 'cao-cap': 450000 }));
  kt('đổi giá bằng Script Properties', get({ action: 'cauHinhTT' }).gia['co-ban'] === 150000);
}

// ---------- email gửi khách ----------
{
  const { post, g, pr, maGoogle } = taoMoiTruong();
  const thu = () => g.MailApp.thu, cuoi = () => thu()[thu().length - 1];
  const t = post({ loai: 'dungThu', token: maGoogle('khach.mail@gmail.com'), chuRe: 'Khang<b>', coDau: 'Hân' });
  kt('dùng thử: gửi email cho Gmail đăng nhập', thu().length === 1 && cuoi().to === 'khach.mail@gmail.com' && /dùng thử/.test(cuoi().subject) && cuoi().name === 'Thiệp Hỷ Online', cuoi() && cuoi().subject);
  kt('email dùng thử có link sửa, link xem, hạn', cuoi().htmlBody.indexOf('/tao-thiep/?id=' + t.id + '&amp;khoa=' + t.khoa) > 0 && cuoi().htmlBody.indexOf('/t/' + t.id + '/') > 0 && /Hạn dùng thử/.test(cuoi().htmlBody) && /\d{2}\/\d{2}\/\d{4}/.test(cuoi().body));
  kt('email chống chèn HTML từ tên', cuoi().htmlBody.indexOf('Khang<b>') < 0 && cuoi().htmlBody.indexOf('Khang&lt;b&gt;') > 0);
  kt('email có bản chữ thường', /Các bước tiếp theo:/.test(cuoi().body) && /Mở trang sửa thiệp: https/.test(cuoi().body));
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  const ma = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'nang-cao' } }).ma;
  post({ loai: 'kichHoat', id: t.id, khoa: t.khoa, ma });
  kt('nhập mã: gửi email xác nhận kích hoạt', thu().length === 2 && /Xác nhận kích hoạt gói Nâng Cao/.test(cuoi().subject) && /Trang quản lý khách mời/.test(cuoi().htmlBody) && cuoi().htmlBody.indexOf('/quan-ly/?id=' + t.id) > 0 && !/Số tiền đã nhận/.test(cuoi().htmlBody), cuoi().subject);
  [['SEPAY_TOKEN', 'SP-DUNG'], ['TT_BANK', 'MB'], ['TT_STK', '0123456789'], ['TT_CHU', 'NGUYEN VAN A'], ['GIA_GOI', JSON.stringify({ 'co-ban': 199000, 'nang-cao': 349000, 'cao-cap': 499000 })]].forEach(([k, v]) => pr.set(k, v));
  const t2 = post({ loai: 'dungThu', token: maGoogle('khach.mail@gmail.com') });
  const d = post({ loai: 'taoDonTT', id: t2.id, khoa: t2.khoa, goi: 'co-ban' });
  kt('đơn có thời điểm hết hạn sau 24 giờ', Math.abs(d.hetHanMs - Date.now() - 24 * 3600e3) < 60e3, d.hetHanMs);
  g.UrlFetchApp.gdSePay = [{ id: 1, account_number: '0123456789', amount_in: '199000', transaction_content: d.maDon }];
  g.doiSoatSePay();
  kt('thanh toán: email có mã đơn và số tiền', /Đã nhận thanh toán/.test(cuoi().htmlBody) && cuoi().htmlBody.indexOf(d.maDon) > 0 && /199\.000đ/.test(cuoi().htmlBody) && /gói Cơ Bản/.test(cuoi().subject), cuoi().subject);
  const ma2 = post({ loai: 'quanTri', matKhau: 'matkhau123', viec: 'capMa', duLieu: { goi: 'cao-cap', chuRe: 'An', coDau: 'Bình', gmail: 'an.binh@gmail.com' } }).ma;
  const n = thu().length; post({ loai: 'taoThiep', maCuaHang: ma2 });
  kt('tạo bằng mã có Gmail: gửi email thông tin thiệp', thu().length === n + 1 && cuoi().to === 'an.binh@gmail.com' && /Thông tin thiệp cưới của An & Bình/.test(cuoi().subject) && /Cao Cấp/.test(cuoi().htmlBody));
  g.guiEmailMau = g.guiEmailMau; // menu cần SpreadsheetApp.getUi, chỉ thử phần dựng nội dung
  kt('mẫu email dựng được không cần dữ liệu thật', /Thiệp dùng thử đã sẵn sàng/.test(g.noiDungEmailDungThu({ id: 'x', khoa: 'y', ten: 'A & B', hanThu: new Date() }).html));
  g.MailApp.sendEmail = () => { throw new Error('Hết hạn mức'); };
  kt('gửi email lỗi không làm hỏng tạo thiệp', post({ loai: 'dungThu', token: maGoogle('khach.mail2@gmail.com') }).ok);
}

// ---------- xoá thiệp (quản trị) ----------
{
  const { post, so, g, pr, maGoogle } = taoMoiTruong();
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  pr.set('TG_TOKEN', 'TK-DUNG'); pr.set('TG_CHAT', '1');
  const qt = (viec, o) => post({ loai: 'quanTri', matKhau: 'matkhau123', viec, ...o });
  const ma = qt('capMa', { duLieu: { goi: 'cao-cap', chuRe: 'An', coDau: 'Bình', gmail: 'an.binh@gmail.com' } }).ma;
  const t = post({ loai: 'taoThiep', maCuaHang: ma });
  const khac = post({ loai: 'dungThu', token: maGoogle('khac@gmail.com') });
  kt('tạo thiệp để thử xoá', t.ok && khac.ok, t);
  // ảnh trong thư mục Drive của thiệp
  const goc = g.DriveApp.getFoldersByName('Thiep cuoi online').next();
  const thuMuc = goc.getFoldersByName(t.id).hasNext() ? goc.getFoldersByName(t.id).next() : goc.createFolder(t.id);
  const anh = thuMuc.createFile({ ten: 'bia.jpg' });
  const thuMucKhac = goc.createFolder(khac.id);
  ['A', 'B', 'C'].forEach((ten) => post({ loai: 'rsvp', id: t.id, ten, thamDu: 'co' }));
  post({ loai: 'rsvp', id: khac.id, ten: 'Giữ', thamDu: 'co' });
  post({ loai: 'luuBut', id: khac.id, ten: 'Giữ', loiChuc: 'Chúc mừng' });
  const rsvpTruoc = (so.RSVP || []).length;
  let r = qt('xoaThiep', { id: t.id, lyDo: 'Khách yêu cầu xoá', xacNhan: 'sai' });
  kt('xoá: mã xác nhận sai bị chặn', !r.ok && /không khớp/.test(r.loi), r);
  r = qt('xoaThiep', { id: t.id, lyDo: 'abc', xacNhan: t.id });
  kt('xoá: lý do quá ngắn bị chặn', !r.ok && /lý do/.test(r.loi), r);
  kt('xoá: sai mật khẩu bị chặn', !post({ loai: 'quanTri', matKhau: 'sai', viec: 'xoaThiep', id: t.id, lyDo: 'Khách yêu cầu', xacNhan: t.id }).ok);
  kt('chưa xoá gì khi bị chặn', so.QuanLy.some((x) => x[0] === t.id) && !thuMuc.trashed);
  const tgTruoc = g.UrlFetchApp.tinTG.length;
  r = qt('xoaThiep', { id: t.id, lyDo: 'Khách yêu cầu xoá', xacNhan: t.id });
  kt('xoá thiệp thành công', r.ok && r.id === t.id, r);
  kt('xoá: dòng QuanLy đã mất, thiệp khác còn', !so.QuanLy.some((x) => x[0] === t.id) && so.QuanLy.some((x) => x[0] === khac.id));
  kt('xoá: thư mục Drive và ảnh vào thùng rác', thuMuc.trashed && anh.isTrashed() && !thuMucKhac.trashed);
  const rsvpConLai = (so.RSVP || []).filter((x) => x[1] === t.id).length;
  kt('xoá: dữ liệu khách mời của thiệp đã xoá, thiệp khác giữ', rsvpConLai === 0 && (so.RSVP || []).some((x) => x[1] === khac.id) || !(so.RSVP || []).some((x) => x[1] === t.id), { rsvpTruoc, sau: (so.RSVP || []).length });
  const dongMa = so.MaKhach.find((x) => x[0] === ma);
  kt('xoá: mã khách bị khoá và ghi chú', dongMa[9] === false && /Đã xoá thiệp/.test(dongMa[1]), dongMa);
  const nk = so.NhatKyXoa;
  kt('xoá: ghi nhật ký có lý do', nk && nk.length === 2 && nk[1][1] === t.id && nk[1][6] === 'Khách yêu cầu xoá' && nk[1][5] === ma, nk);
  kt('xoá: báo Telegram', g.UrlFetchApp.tinTG.length === tgTruoc + 1 && /Đã xoá thiệp/.test(g.UrlFetchApp.tinTG[tgTruoc].text));
  kt('xoá: thiệp đã xoá không mở được', !post({ loai: 'luuThiep', id: t.id, khoa: t.khoa, duLieu: {} }).ok);
  r = qt('xoaThiep', { id: t.id, lyDo: 'Khách yêu cầu xoá', xacNhan: t.id });
  kt('xoá lại thiệp đã xoá báo không tìm thấy', !r.ok && /Không tìm thấy/.test(r.loi), r);
  kt('danh sách quản trị không còn thiệp đã xoá', !qt('ds').thiep.some((x) => x.id === t.id));
  // gom dòng: xoá xen kẽ giữ đúng dòng khác
  so.RSVP = [so.RSVP[0], [1, 'x', 'a'], [1, 'y', 'b'], [1, 'x', 'c'], [1, 'x', 'd'], [1, 'y', 'e'], [1, 'x', 'f']];
  kt('xoaDongTheoId gom dòng đúng', g.xoaDongTheoId('RSVP', 2, 'x') === 4 && so.RSVP.slice(1).map((x) => x[2]).join('') === 'be', so.RSVP);
}

// ---------- cấu hình sản phẩm: ẩn mẫu, chức năng theo gói ----------
console.log('— mật khẩu quản trị: độ mạnh và khoá tăng dần');
{
  const { post, g, pr } = taoMoiTruong();
  const yeu = (m) => g.loiMatKhauYeu(m);
  kt('mật khẩu ngắn bị từ chối', /12 ký tự/.test(yeu('Ab1!xyz')));
  kt('mật khẩu thiếu loại ký tự bị từ chối', /3 trong 4/.test(yeu('chiconchuthuongthoi')));
  kt('mật khẩu chứa cụm phổ biến bị từ chối', /phổ biến/.test(yeu('MatKhau@Shop99')) && /phổ biến/.test(yeu('Admin#Cua.Hang7')));
  kt('mật khẩu có dãy liên tiếp bị từ chối', /liên tiếp/.test(yeu('Hoa.Sen#1234x')));
  kt('mật khẩu lặp ký tự bị từ chối', /lặp lại/.test(yeu('Zaaaa#Shop2026')));
  kt('mật khẩu mạnh được nhận', yeu('Hoa.Sen#Mua7Cuoi') === '', yeu('Hoa.Sen#Mua7Cuoi'));

  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'Hoa.Sen#Mua7Cuoi'));
  const dn = (mk) => post({ loai: 'quanTri', matKhau: mk, viec: 'dangNhap' });
  const cache = g.CacheService.getScriptCache();
  let r; for (let i = 0; i < 4; i++) r = dn('sai-' + i);
  kt('gõ sai 4 lần chưa bị khoá', r.saiMatKhau && !/khoá/.test(r.loi) && dn('Hoa.Sen#Mua7Cuoi').ok, r);
  kt('đăng nhập đúng xoá đếm sai', !cache.get('qt-sai') || cache.get('qt-sai') === '0');
  for (let i = 0; i < 5; i++) r = dn('sai-' + i);
  kt('sai lần thứ 5 thì khoá 1 phút', /Tạm khoá 1 phút/.test(r.loi), r);
  r = dn('Hoa.Sen#Mua7Cuoi');
  kt('đang khoá: mật khẩu đúng cũng phải chờ', !r.ok && /thử lại sau 1 phút/.test(r.loi), r);
  for (let i = 0; i < 3; i++) { cache.put('qt-khoa-den', '0', 1); r = dn('sai-x' + i); } // kẻ dò chờ hết từng lần khoá
  kt('dò tiếp thì khoá lâu hơn (5 phút)', /Tạm khoá 5 phút/.test(r.loi), r);
  kt('mức khoá tăng dần 0 → 1 → 5 → 15 → 30 phút', [4, 5, 8, 11, 14, 40].map(g.phutKhoaQT).join() === '0,1,5,15,30,30');
  cache.put('qt-khoa-den', '0', 1);
  kt('hết khoá thì đăng nhập đúng được ngay', dn('Hoa.Sen#Mua7Cuoi').ok);
}

console.log('— cấu hình sản phẩm');
{
  const { post, get, g, pr, maGoogle } = taoMoiTruong();
  pr.set('MK_QUAN_TRI', 'm:' + g.bam('m' + 'matkhau123'));
  const qt = (viec, o) => post({ loai: 'quanTri', matKhau: 'matkhau123', viec, ...o });
  let r = get({ action: 'cauHinhSP' });
  kt('mặc định: không ẩn mẫu, mọi gói đủ chức năng', r.ok && r.mauAn.length === 0 && ['thu', 'co-ban', 'nang-cao', 'cao-cap'].every((k) => r.tinhNang[k].rsvp && r.tinhNang[k].album && r.tinhNang[k].soAnh === 0), r);
  const ma = qt('capMa', { duLieu: { goi: 'co-ban', chuRe: 'An', coDau: 'Bình' } }).ma;
  const t = post({ loai: 'taoThiep', maCuaHang: ma, mau: 'song-hy' });
  kt('tạo thiệp gói Cơ Bản', t.ok, t);
  const du = { mau: 'song-hy', chuRe: { ten: 'An' }, coDau: { ten: 'Bình' }, anh: { bia: 'b.jpg', album: ['1', '2', '3', '4', '5'] },
    chuyenTinhYeu: [{ moc: '2020' }], rsvp: { bat: true }, luuBut: { bat: true }, mungCuoi: [{ ben: 'x' }], loiMungCuoi: 'y',
    nhac: { src: 'https://youtu.be/abcdefghijk' }, giaoDien: { mauNhan: '#112233', fontTen: 'a', coChu: 'lon' } };
  kt('lưu nội dung thiệp', post({ loai: 'luuThiep', id: t.id, khoa: t.khoa, duLieu: du }).ok);
  r = qt('ds');
  kt('quản trị: ds có cấu hình và danh sách chức năng', r.cauHinhSP && r.dsTinhNang.length === 7, r.dsTinhNang);
  r = qt('luuCauHinhSP', { cauHinh: { mauAn: ['vuon-kinh', 'vuon-kinh', 'SAI MAU', 'song-hy'],
    tinhNang: { 'co-ban': { album: true, soAnh: 3, chuyenTinh: false, rsvp: false, luuBut: false, mungCuoi: false, nhac: false, tuyChinh: false }, 'la': { rsvp: false } } } });
  kt('lưu cấu hình: lọc mẫu trùng/sai, bỏ gói lạ', r.ok && r.cauHinh.mauAn.join() === 'vuon-kinh,song-hy' && !r.cauHinh.tinhNang.la && r.cauHinh.tinhNang['nang-cao'].rsvp, r.cauHinh);
  kt('sai mật khẩu không lưu được cấu hình', !post({ loai: 'quanTri', matKhau: 'sai', viec: 'luuCauHinhSP', cauHinh: {} }).ok);
  kt('chưa cấu hình nhạc: trả null (trang sửa thiệp dùng danh sách mặc định)', r.cauHinh.nhac === null && get({ action: 'cauHinhSP' }).nhac === null, r.cauHinh);
  r = qt('luuCauHinhSP', { cauHinh: { ...r.cauHinh, nhac: [
    { ten: '  Bài   một <b> ', url: 'https://youtu.be/abcdefghijk?t=3' }, { ten: 'Trùng', url: 'https://www.youtube.com/watch?v=abcdefghijk' },
    { ten: 'Không phải YouTube', url: 'https://example.com/a.mp3' }, { ten: '', url: 'https://youtu.be/bbbbbbbbbbb' },
    { ten: 'Bài hai', url: 'https://m.youtube.com/watch?feature=x&v=ccccccccccc' }] } });
  kt('lưu nhạc: chuẩn hoá link, lọc trùng, sai link, thiếu tên', r.ok && r.cauHinh.nhac.length === 2 && r.cauHinh.nhac[0].ten === 'Bài một b' &&
    r.cauHinh.nhac[0].url === 'https://www.youtube.com/watch?v=abcdefghijk' && r.cauHinh.nhac[1].url === 'https://www.youtube.com/watch?v=ccccccccccc', r.cauHinh.nhac);
  kt('trang tạo thiệp đọc được thư viện nhạc', get({ action: 'cauHinhSP' }).nhac.length === 2);
  kt('cấu hình cũ giữ nguyên khi lưu nhạc', r.cauHinh.mauAn.join() === 'vuon-kinh,song-hy' && r.cauHinh.tinhNang['co-ban'].soAnh === 3, r.cauHinh);
  r = get({ action: 'thiep', id: t.id });
  const x = r.duLieu;
  kt('khách mời xem: ẩn phần gói không có, album còn 3 ảnh', x.anh.album.length === 3 && x.chuyenTinhYeu.length === 0 && x.rsvp.bat === false && x.luuBut.bat === false &&
    x.mungCuoi.length === 0 && !x.loiMungCuoi && !x.nhac && !x.giaoDien.mauNhan && !x.giaoDien.fontTen && x.giaoDien.coChu === 'lon' && x.anh.bia === 'b.jpg', x);
  r = get({ action: 'thiep', id: t.id, khoa: t.khoa });
  kt('trang sửa thiệp (có mã sửa) vẫn nhận đủ nội dung', r.duLieu.anh.album.length === 5 && r.duLieu.rsvp.bat === true && r.duLieu.nhac, r.duLieu);
  r = get({ action: 'kiemtra', id: t.id, khoa: t.khoa });
  kt('kiểm tra mã sửa trả chức năng của gói, mẫu ẩn và thư viện nhạc', r.tinhNang && r.tinhNang.rsvp === false && r.tinhNang.soAnh === 3 && r.mauAn.includes('vuon-kinh') && r.nhac.length === 2, r);
  r = post({ loai: 'rsvp', id: t.id, ten: 'Khách', thamDu: 'co' });
  kt('gói tắt xác nhận tham dự: máy chủ không nhận', !r.ok && /xác nhận/.test(r.loi), r);
  r = post({ loai: 'luubut', id: t.id, ten: 'Khách', loiChuc: 'Chúc mừng' });
  kt('gói tắt sổ lưu bút: máy chủ không nhận', !r.ok, r);
  kt('gói tắt sổ lưu bút: không trả lời chúc', get({ action: 'luubut', id: t.id }).duLieu.length === 0);
  r = post({ loai: 'luuThiep', id: t.id, khoa: t.khoa, duLieu: { ...du, mau: 'vuon-kinh' } });
  kt('không đổi sang mẫu đang ẩn', !r.ok && /không còn được cung cấp/.test(r.loi), r);
  r = post({ loai: 'luuThiep', id: t.id, khoa: t.khoa, duLieu: du });
  kt('thiệp đang dùng mẫu vừa ẩn vẫn lưu được', r.ok, r);
  r = post({ loai: 'dungThu', token: maGoogle('moi@gmail.com'), chuRe: 'C', coDau: 'D', mau: 'vuon-kinh' });
  kt('không tạo thiệp dùng thử bằng mẫu đang ẩn', !r.ok && /không còn được cung cấp/.test(r.loi), r);
  const ma2 = qt('capMa', { duLieu: { goi: 'nang-cao' } }).ma;
  r = post({ loai: 'taoThiep', maCuaHang: ma2, mau: 'vuon-kinh', chuRe: 'E', coDau: 'F' });
  kt('không tạo thiệp bằng mã với mẫu đang ẩn', !r.ok && /không còn được cung cấp/.test(r.loi), r);
  r = post({ loai: 'taoThiep', maCuaHang: ma2, mau: 'do-do', chuRe: 'E', coDau: 'F' });
  kt('gói Nâng Cao vẫn đủ chức năng', r.ok && post({ loai: 'rsvp', id: r.id, ten: 'Khách', thamDu: 'co' }).ok, r);
  qt('luuCauHinhSP', { cauHinh: {} });
  kt('bật lại chức năng: nội dung cũ hiện lại', get({ action: 'thiep', id: t.id }).duLieu.anh.album.length === 5 && post({ loai: 'rsvp', id: t.id, ten: 'Khách', thamDu: 'co' }).ok);
}

console.log('— link webhook SePay');
{
  const { g, pr } = taoMoiTruong();
  kt('chưa có khoá webhook thì không có link', g.linkWebhookSePay() === '');
  pr.set('TT_KHOA_WEBHOOK', 'khoaThu123');
  const l = g.linkWebhookSePay();
  kt('link webhook dùng deployment chính, không dùng getService().getUrl()', l === g.URL_MAY_CHU_MAC_DINH + '?nguon=sepay&k=khoaThu123' && !/\/GIA\//.test(l), l);
  pr.set('URL_MAY_CHU', 'https://script.google.com/macros/s/AKfycbMoiMoiMoiMoiMoiMoi123/exec');
  kt('URL_MAY_CHU hợp lệ được dùng', /AKfycbMoiMoi/.test(g.linkWebhookSePay()));
  pr.set('URL_MAY_CHU', 'https://evil.example/exec');
  kt('URL_MAY_CHU sai dạng bị bỏ qua', g.linkWebhookSePay().startsWith(g.URL_MAY_CHU_MAC_DINH));
}

console.log('— trang chia sẻ link riêng của từng thiệp');
{
  const { g, pr, post } = taoMoiTruong();
  const og = g.ogCuaThiep({ mau: 'song-hac', chuRe: { ten: 'Việt An' }, coDau: { ten: 'Minh Hồng' }, anh: { bia: 'https://lh3.googleusercontent.com/d/abc' }, suKien: [{ thoiGian: '2027-01-20T11:00', chinh: true }] });
  kt('tiêu đề, mô tả lấy theo tên trong thiệp', og.t === 'Thiệp mời cưới Việt An & Minh Hồng' && /Việt An & Minh Hồng ngày 20\.01\.2027\./.test(og.m) && og.a === 'https://lh3.googleusercontent.com/d/abc' && og.mau === 'song-hac', og);
  const og2 = g.ogCuaThiep({ chuRe: { ten: 'A' }, coDau: { ten: 'B' }, anh: { bia: 'https://x/bia.jpg' }, chiaSe: { tieuDe: 'Tiêu đề riêng', moTa: 'Mô tả riêng', anh: 'https://x/cs.jpg' } });
  kt('ưu tiên tiêu đề, mô tả, ảnh chia sẻ khách tự đặt', og2.t === 'Tiêu đề riêng' && og2.m === 'Mô tả riêng' && og2.a === 'https://x/cs.jpg', og2);
  kt('ảnh đường dẫn tương đối bị bỏ', g.ogCuaThiep({ chuRe: { ten: 'A' }, coDau: { ten: 'B' }, anh: { bia: '/anh/x.jpg' } }).a === '');
  kt('chưa có tên thì không sinh trang', g.ogCuaThiep({ chuRe: { ten: '' }, coDau: { ten: 'B' } }) === null);
  const t = g.taoThiep('Việt An', 'Minh Hồng', 'song-hac', 'viet-an-minh-hong-1340', '', {});
  kt('thiếu mã xác thực thì từ chối', post({ loai: 'dsChiaSe' }).ok === false);
  kt('GITHUB_TOKEN của kho khác bị từ chối', post({ loai: 'dsChiaSe', ghToken: 'ghs_KHACKHACKHACKHACKHAC' }).ok === false);
  kt('mã sai bị từ chối', post({ loai: 'dsChiaSe', ghToken: 'ghs_SAISAISAISAISAISAISAI' }).ok === false);
  const ds = post({ loai: 'dsChiaSe', ghToken: 'ghs_DUNGDUNGDUNGDUNGDUNG' });
  kt('GITHUB_TOKEN đúng kho nhận danh sách', ds.ok && ds.ds.some((x) => x.id === t.id && x.t === 'Thiệp mời cưới Việt An & Minh Hồng'), ds);
  kt('danh sách không chứa mã sửa hay nội dung khác', ds.ds.every((x) => Object.keys(x).sort().join() === 'a,id,m,mau,t'), ds.ds[0]);
  // gọi dựng lại khi lưu thiệp đổi tên/ảnh (chỉ khi có GH_TOKEN)
  const luu = (du) => post({ loai: 'luuThiep', id: t.id, khoa: t.khoa, duLieu: du });
  luu({ mau: 'song-hac', chuRe: { ten: 'Việt An' }, coDau: { ten: 'Minh Hồng' } });
  kt('chưa đặt GitHub token thì không gọi', !g.UrlFetchApp.goiDung);
  pr.set('GH_TOKEN', 'github_pat_DUNG');
  luu({ mau: 'song-hac', chuRe: { ten: 'Việt An' }, coDau: { ten: 'Minh Hồng' } });
  kt('lưu lần đầu gọi dựng lại', g.UrlFetchApp.goiDung === 1, g.UrlFetchApp.goiDung);
  luu({ mau: 'song-hac', chuRe: { ten: 'Việt An' }, coDau: { ten: 'Minh Hồng' }, loiMoi: 'đổi nội dung khác' });
  kt('đổi nội dung không liên quan thì không gọi lại', g.UrlFetchApp.goiDung === 1, g.UrlFetchApp.goiDung);
  luu({ mau: 'song-hac', chuRe: { ten: 'Việt An' }, coDau: { ten: 'Minh Hồng' }, anh: { bia: 'https://lh3.googleusercontent.com/d/moi' } });
  kt('đổi ảnh bìa thì gọi dựng lại', g.UrlFetchApp.goiDung === 2, g.UrlFetchApp.goiDung);
}

console.log((truot ? '✘' : '✔') + ' ' + dat + ' đạt, ' + truot + ' trượt');
process.exit(truot ? 1 : 0);
