/**
 * Thiệp cưới online — máy chủ miễn phí (Google Apps Script + Google Sheets + Google Drive).
 * Cài một lần cho cả cửa hàng (xem HUONG-DAN.md, mục 4).
 *
 *  - Xác nhận tham dự, sổ lưu bút của khách mời.
 *  - Khách tự tạo thiệp online ở trang /tao-thiep/: nội dung thiệp lưu trong trang tính "QuanLy",
 *    ảnh và nhạc lưu trong thư mục Google Drive "Thiep cuoi online/<mã thiệp>" (chế độ ai có link đều xem được).
 *
 * Trang tính được tạo tự động:
 *   QuanLy : id | khoa | ten_thiep | ngay_tao | du_lieu | ngay_sua | sheet | goi | gmail_chu | han_thu
 *            (khoa = mã sửa thiệp, cũng là mã xem danh sách xác nhận; du_lieu = nội dung thiệp dạng JSON;
 *             sheet = mã Google Sheet riêng của thiệp; goi = thu (dùng thử) | co-ban | nang-cao | cao-cap,
 *             để trống = thiệp tạo bằng mã cũ, đủ tính năng; gmail_chu = Gmail đăng nhập Google khi tạo thiệp dùng thử;
 *             han_thu = ngày hết hạn dùng thử)
 *   MaKhach: ma | ghi_chu | gmail | ngay_cap | id_thiep | ngay_dung | chu_re | co_dau | han_dung | duoc_dung | goi
 *            (mã kích hoạt cấp riêng cho từng khách; han_dung = ngày hết hạn của thiệp, duoc_dung = ô tích, bỏ tích là khoá
 *             cả mã lẫn thiệp; máy chủ đọc trực tiếp trang tính mỗi lần, sửa ô là có hiệu lực ngay;
 *            tên chú rể, cô dâu, Gmail ghi sẵn khi cấp mã thì khách chỉ cần nhập mã; khách điền thêm thì ghi ngược lại vào đây;
 *            điền sẵn id_thiep, ví dụ khang-han, để thiệp tạo bằng mã đó có đúng mã thiệp này)
 *   RSVP, LuuBut: chỉ dùng cho thiệp cũ chưa có Google Sheet riêng.
 *   LienHe : lời nhắn từ mục Liên hệ của trang bán hàng (tạo khi có lời nhắn đầu tiên; tích da_xu_ly khi đã trả lời).
 *   DanhGia: đánh giá, góp ý của khách làm thiệp và lý do chưa mua khi hết hạn dùng thử (xem ở trang quản trị, tab Đánh giá).
 *
 * Thông báo Telegram: menu "Thiệp cưới → Cài thông báo Telegram" (dán token bot, lưu ở Script Properties TG_TOKEN, TG_CHAT;
 * không ghi token vào mã). Báo khi: khách mới đăng nhập Google, tạo thiệp dùng thử, tạo thiệp bằng mã, kích hoạt gói,
 * gửi yêu cầu đặt thiệp hoặc lời nhắn liên hệ.
 *
 * Dùng thử: khách đăng nhập Google ở /tao-thiep/ để tạo thiệp dùng thử (không cần mã), hạn SO_NGAY_THU ngày;
 * link thiệp có dải "Bản xem thử" và chưa dùng được link mời theo tên khách. Mua gói thì nhập mã kích hoạt ngay trong
 * trang sửa thiệp: thiệp giữ nguyên nội dung và link. Đăng nhập Google cần GOOGLE_CLIENT_ID (xem HUONG-DAN.md).
 *
 * Mỗi thiệp có một Google Sheet riêng (thư mục Drive "Thiep cuoi online/<mã thiệp>"), gồm 2 trang tính
 * "Xác nhận tham dự" và "Lời chúc"; chia sẻ cho Gmail của cô dâu chú rể để họ tự xem, tự ẩn lời chúc.
 *
 * Bán thiệp: menu "Thiệp cưới" → "Cấp mã cho khách" (khách tự tạo thiệp ở /tao-thiep/ bằng mã đó, mỗi mã một thiệp)
 * hoặc "Tạo thiệp cho khách" (bạn tạo hộ). Mã cửa hàng dùng chung (Script Properties) vẫn dùng được nếu đã đặt.
 */

// ĐỊA CHỈ TRANG WEB CỦA BẠN (không có dấu / ở cuối) — dùng để tạo link gửi khách
var DIA_CHI_WEB = 'https://thiepcuoiviet.github.io';
// tên cửa hàng và Zalo hỗ trợ ghi trong email gửi khách (Script Properties TEN_CUA_HANG, ZALO_CUA_HANG ghi đè)
var TEN_CUA_HANG = 'Thiệp Hỷ Online', ZALO_CUA_HANG = '0384400647';

// Mã ứng dụng OAuth (Google Cloud → API và dịch vụ → Thông tin xác thực) dùng cho nút Đăng nhập Google; phải trùng googleClientId
// trong du-lieu/cau-hinh.json. Để trống thì tắt dùng thử bằng Google. Có thể đặt bằng Script Properties GOOGLE_CLIENT_ID.
var GOOGLE_CLIENT_ID = '1065109364077-jcvv0d22ka9inoispah3hnm75lsl696i.apps.googleusercontent.com';
var SO_NGAY_THU = 7, TOI_DA_THU_MOI_GMAIL = 3;
var TOI_DA_ANH_THU = 8, TOI_DA_FILE_THU = 40; // bản dùng thử: 1 ảnh bìa, tối đa 8 ảnh album, 8 ảnh chuyện tình yêu; tối đa 40 file tải lên
var GOI = { 'co-ban': 'Cơ Bản', 'nang-cao': 'Nâng Cao', 'cao-cap': 'Cao Cấp' };

var TAB = { QL: 'QuanLy', RSVP: 'RSVP', LB: 'LuuBut', MK: 'MaKhach', LH: 'LienHe', DG: 'DanhGia', TT: 'ThanhToan', XOA: 'NhatKyXoa' };
/* thanh toán online: giá (đồng) và thời hạn lưu trữ (tháng) của từng gói; đổi giá ở đây hoặc Script Properties GIA_GOI (JSON) */
/* hiện chỉ bán gói Cao Cấp; giá 0 = gói không bán online (trang thanh toán ẩn, không tạo đơn) */
var GIA_GOI = { 'co-ban': 0, 'nang-cao': 0, 'cao-cap': 245000 };
var THANG_GOI = { 'co-ban': 6, 'nang-cao': 12, 'cao-cap': 12 };
var GIO_GIU_DON = 24; // đơn chưa trả sau 24 giờ thì hết hạn
var COT = {
  QuanLy: ['id', 'khoa', 'ten_thiep', 'ngay_tao', 'du_lieu', 'ngay_sua', 'sheet', 'goi', 'gmail_chu', 'han_thu'],
  MaKhach: ['ma', 'ghi_chu', 'gmail', 'ngay_cap', 'id_thiep', 'ngay_dung', 'chu_re', 'co_dau', 'han_dung', 'duoc_dung', 'goi'],
  RSVP: ['thoi_gian', 'id', 'ten', 'sdt', 'tham_du', 'so_nguoi', 'ben', 'loi_nhan', 'khach_link'],
  LuuBut: ['thoi_gian', 'id', 'ten', 'loi_chuc', 'hien'],
  LienHe: ['thoi_gian', 'ho_ten', 'lien_lac', 'chu_de', 'loi_nhan', 'da_xu_ly'],
  DanhGia: ['thoi_gian', 'id_thiep', 'gmail', 'loai', 'so_sao', 'thich', 'can_cai_thien', 'noi_dung', 'goi'],
  ThanhToan: ['thoi_gian', 'ma_don', 'id_thiep', 'goi', 'so_tien', 'trang_thai', 'thoi_gian_tra', 'ma_gd', 'so_tien_nhan', 'gmail', 'ma_kich_hoat', 'ghi_chu'],
  NhatKyXoa: ['thoi_gian', 'id_thiep', 'ten_thiep', 'goi', 'gmail', 'ma_khach', 'ly_do', 'so_xac_nhan', 'so_loi_chuc', 'so_danh_gia', 'drive']
};
var C_DU_LIEU = 5, C_NGAY_SUA = 6, C_SHEET = 7, C_GOI = 8, C_GMAIL_CHU = 9, C_HAN_THU = 10; // cột của QuanLy (đánh số từ 1)
// Google Sheet riêng của từng thiệp: tên trang tính và tiêu đề cột (đọc theo vị trí cột, không đổi thứ tự)
var RIENG = {
  RSVP: { ten: 'Xác nhận tham dự', cot: ['Thời gian', 'Họ tên', 'Điện thoại', 'Tham dự', 'Số người', 'Khách của', 'Lời nhắn', 'Tên trên link'] },
  LB: { ten: 'Lời chúc', cot: ['Thời gian', 'Họ tên', 'Lời chúc', 'Hiện trên thiệp'] }
};
var TOI_DA_DU_LIEU = 45000;                    // một ô Google Sheets chứa tối đa 50.000 ký tự
var THU_MUC_GOC = 'Thiep cuoi online';
var KIEU_FILE = { 'image/jpeg': 4.5e6, 'image/png': 4.5e6, 'image/webp': 4.5e6, 'audio/mpeg': 14e6, 'audio/mp4': 14e6, 'audio/x-m4a': 14e6 };

/* ---------- cài đặt, menu ---------- */
function caiDat() { // chạy tay 1 lần (và chạy lại sau mỗi lần cập nhật mã) để tạo trang tính và cấp quyền Drive
  Object.keys(COT).forEach(function (t) {
    var sh = trang(t), dau = sh.getRange(1, 1, 1, COT[t].length);
    dau.setValues([COT[t]]);
  });
  // MaKhach: ô tích duoc_dung (đã tích) và định dạng ngày cho han_dung ở các dòng đang có
  var mk = trang(TAB.MK), n = mk.getLastRow();
  if (n >= 2) {
    var cot = mk.getRange(2, 10, n - 1, 1), v = cot.getValues();
    cot.insertCheckboxes();
    cot.setValues(v.map(function (x) { return [x[0] === '' ? true : !(x[0] === false || String(x[0]).toUpperCase() === 'FALSE')]; }));
    mk.getRange(2, 9, n - 1, 1).setNumberFormat('dd/mm/yyyy');
  }
  thuMucGoc();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Thiệp cưới')
    .addItem('Cấp mã cho khách (khách tự tạo thiệp)', 'capMaChoKhach')
    .addItem('Tạo thiệp cho khách', 'taoThiepChoKhach')
    .addItem('Lấy lại link của thiệp đang chọn', 'layLinkDongDangChon')
    .addItem('Google Sheet riêng của thiệp đang chọn', 'sheetDongDangChon')
    .addSeparator()
    .addItem('Đặt mã cửa hàng (để khách tự tạo thiệp)', 'datMaCuaHang')
    .addItem('Tắt chia sẻ ảnh của thiệp dùng thử hết hạn', 'donThuHetHanMenu')
    .addItem('Đặt mật khẩu trang quản trị cửa hàng', 'datMatKhauQuanTri')
    .addItem('Cài thông báo Telegram', 'caiTelegram')
    .addItem('Cài thanh toán online (SePay)', 'caiThanhToan')
    .addItem('Xem link webhook SePay', 'xemLinkWebhook')
    .addItem('Cài cập nhật ảnh chia sẻ link (GitHub)', 'caiChiaSeGithub')
    .addItem('Gửi email mẫu cho tôi (xem thử, cấp quyền gửi email)', 'guiEmailMau')
    .addToUi();
}

function taoThiepChoKhach() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('Tạo thiệp cho khách', 'Tên chú rể trên thiệp (ví dụ: Minh Khang)', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var r2 = ui.prompt('Tạo thiệp cho khách', 'Tên cô dâu trên thiệp (ví dụ: Ngọc Hân)', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var chuRe = cat(r1.getResponseText(), 40), coDau = cat(r2.getResponseText(), 40);
  if (!chuRe || !coDau) { ui.alert('Cần nhập đủ tên chú rể và cô dâu.'); return; }
  var r3 = ui.prompt('Tạo thiệp cho khách', 'Mã thiệp, hiện trên link thiệp (chữ thường không dấu, số, dấu gạch ngang; ví dụ: khang-han).\n' +
    'Để trống để tự tạo.', ui.ButtonSet.OK_CANCEL);
  if (r3.getSelectedButton() !== ui.Button.OK) return;
  var maMuon = String(r3.getResponseText() || '').trim().toLowerCase();
  if (maMuon && !/^[a-z0-9][a-z0-9-]{2,39}$/.test(maMuon)) { ui.alert('Mã thiệp chỉ gồm chữ thường không dấu, số, dấu gạch ngang, dài 3–40 ký tự.'); return; }
  if (maMuon && dsThiep().hasOwnProperty(maMuon)) { ui.alert('Mã thiệp ' + maMuon + ' đã có. Vui lòng chọn mã khác.'); return; }
  var r4 = ui.prompt('Tạo thiệp cho khách', 'Gmail của cô dâu hoặc chú rể để chia sẻ Google Sheet riêng của thiệp.\n' +
    'Để trống nếu chưa có (chia sẻ sau ở menu "Google Sheet riêng của thiệp đang chọn").', ui.ButtonSet.OK_CANCEL);
  if (r4.getSelectedButton() !== ui.Button.OK) return;
  var gmail = String(r4.getResponseText() || '').trim();
  if (gmail && !laEmail(gmail)) { ui.alert('Gmail không hợp lệ.'); return; }
  var t = taoThiep(chuRe, coDau, 'song-hy', maMuon, gmail);
  hienLink(t.id, t.khoa);
}

/* tc (tuỳ chọn): { thu: true, gmailChu } = thiệp dùng thử (không tạo Google Sheet riêng); { goi } = gói của mã đã dùng */
function taoThiep(chuRe, coDau, mau, maMuon, gmail, tc) {
  tc = tc || {};
  var ds = dsThiep(), id = maMuon && !ds.hasOwnProperty(maMuon) ? maMuon : '';
  while (!id || ds.hasOwnProperty(id)) id = khongDau(chuRe + ' ' + coDau).slice(0, 40) + '-' + Math.floor(1000 + Math.random() * 9000);
  var khoa = maNgauNhien(10);
  var duLieu = { id: id, mau: /^[a-z-]{2,20}$/.test(mau || '') ? mau : 'song-hy', chuRe: { ten: chuRe }, coDau: { ten: coDau },
    suKien: [{ ten: 'Tiệc cưới', thoiGian: '', diaDiem: '', diaChi: '', chinh: true }], rsvp: { bat: true }, luuBut: { bat: true } };
  datTieuDe(TAB.QL);
  var hanThu = '';
  if (tc.thu) { hanThu = new Date(); hanThu.setDate(hanThu.getDate() + SO_NGAY_THU); hanThu.setHours(23, 59, 59, 0); }
  var ql = trang(TAB.QL);
  ql.appendRow([id, khoa, chongCongThuc(chuRe + ' & ' + coDau), new Date(), JSON.stringify(duLieu), new Date(), '',
    tc.thu ? 'thu' : (tc.goi || ''), tc.gmailChu || '', hanThu]);
  if (hanThu) ql.getRange(ql.getLastRow(), C_HAN_THU).setNumberFormat('dd/mm/yyyy');
  var loiChiaSe = '';
  if (!tc.thu) {
    try { var ss = taoSheetRieng(id, chuRe + ' & ' + coDau); if (gmail) loiChiaSe = chiaSeSheet(ss, gmail); }
    catch (e) { loiChiaSe = 'Chưa tạo được Google Sheet riêng: ' + e; }
  }
  return { id: id, khoa: khoa, loiChiaSe: loiChiaSe, hanThu: hanThu };
}

/* ---------- mã kích hoạt cấp riêng cho từng khách ---------- */
function capMaChoKhach() {
  var ui = SpreadsheetApp.getUi(), hoi = function (noiDung) {
    var r = ui.prompt('Cấp mã cho khách', noiDung, ui.ButtonSet.OK_CANCEL);
    return r.getSelectedButton() === ui.Button.OK ? String(r.getResponseText() || '').trim() : null;
  };
  var chuRe = hoi('Tên chú rể trên thiệp (ví dụ: Minh Khang). Để trống nếu khách tự nhập khi tạo thiệp.'); if (chuRe === null) return;
  var coDau = hoi('Tên cô dâu trên thiệp (ví dụ: Ngọc Hân). Để trống nếu khách tự nhập khi tạo thiệp.'); if (coDau === null) return;
  var gmail = hoi('Gmail của cô dâu hoặc chú rể để chia sẻ Google Sheet riêng. Để trống nếu chưa có.'); if (gmail === null) return;
  var ghiChu = hoi('Ghi chú để nhận ra khách (ví dụ: Zalo 09xx, gói Cao cấp). Có thể để trống.'); if (ghiChu === null) return;
  var soThang = hoi('Thời hạn lưu trữ thiệp, tính bằng tháng (ví dụ: 6, 12). Để trống là 12 tháng; nhập 0 là không giới hạn.');
  if (soThang === null) return;
  var goi = hoi('Gói: co-ban, nang-cao hoặc cao-cap. Để trống là cao-cap.'); if (goi === null) return;
  var kq = capMa({ chuRe: chuRe, coDau: coDau, gmail: gmail, ghiChu: ghiChu, soThang: soThang, goi: goi || 'cao-cap' });
  if (!kq.ok) { ui.alert(kq.loi); return; }
  var html = HtmlService.createHtmlOutput('<div style="font:14px sans-serif"><p>Mã: <b>' + kq.ma + '</b></p>' +
    '<p>Sao chép tin nhắn dưới đây gửi cho khách qua Zalo:</p><textarea style="width:100%;height:130px" onclick="this.select()">' +
    kq.tin.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</textarea></div>').setWidth(480).setHeight(250);
  ui.showModalDialog(html, 'Mã tạo thiệp cho khách');
}
/* cấp mã dùng chung cho menu Sheet và trang quản trị: o = { chuRe, coDau, gmail, ghiChu, soThang, idThiep, goi } */
function capMa(o) {
  var gmail = String(o.gmail || '').trim(), idThiep = String(o.idThiep || '').trim().toLowerCase();
  var goi = String(o.goi == null ? 'cao-cap' : o.goi).trim();
  if (goi && !GOI.hasOwnProperty(goi)) return { ok: false, loi: 'Gói không hợp lệ.' };
  if (gmail && !laEmail(gmail)) return { ok: false, loi: 'Gmail không hợp lệ.' };
  if (idThiep && !/^[a-z0-9][a-z0-9-]{2,39}$/.test(idThiep)) return { ok: false, loi: 'Mã thiệp chỉ gồm chữ thường không dấu, số, dấu gạch ngang, dài 3–40 ký tự.' };
  if (idThiep && dsThiep().hasOwnProperty(idThiep)) return { ok: false, loi: 'Mã thiệp ' + idThiep + ' đã có thiệp. Vui lòng chọn mã khác.' };
  if (idThiep && !o.boQuaTrungDatTruoc) {
    var dsMk = dsMaKhach();
    for (var k in dsMk) if (dsMk.hasOwnProperty(k) && dsMk[k].id === idThiep && loiKhoa(dsMk[k]) === '') return { ok: false, loi: 'Mã thiệp ' + idThiep + ' đã được đặt trước cho mã ' + k + '.' };
  }
  var soThang = String(o.soThang == null ? '' : o.soThang).trim();
  soThang = soThang === '' ? 12 : parseInt(soThang, 10);
  if (isNaN(soThang) || soThang < 0 || soThang > 120) return { ok: false, loi: 'Thời hạn phải là số tháng từ 0 đến 120.' };
  var han = '';
  if (soThang > 0) { han = new Date(); han.setMonth(han.getMonth() + soThang); han.setHours(0, 0, 0, 0); }
  if (o.hasOwnProperty('hanGiu')) han = docNgay(o.hanGiu) || ''; // cấp lại: giữ nguyên hạn của mã cũ
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ma, cu = dsMaKhach();
    do { ma = 'TC-' + maNgauNhien(8).toUpperCase(); } while (cu.hasOwnProperty(ma));
    datTieuDeMaKhach();
    var mkSh = trang(TAB.MK);
    mkSh.appendRow([ma, chongCongThuc(cat(o.ghiChu, 120)), gmail, new Date(), idThiep, '', chongCongThuc(cat(o.chuRe, 40)), chongCongThuc(cat(o.coDau, 40)), han, true, goi]);
    var dongMoi = mkSh.getLastRow();
    if (han) mkSh.getRange(dongMoi, 9).setNumberFormat('dd/mm/yyyy');
    mkSh.getRange(dongMoi, 10).insertCheckboxes().setValue(true);
  } finally { lock.releaseLock(); }
  var tin = 'Mã kích hoạt ' + (goi ? 'gói ' + GOI[goi] : 'thiệp') + ' của anh chị: ' + ma + '\n' +
    '- Đã có thiệp dùng thử: mở trang sửa thiệp, bấm "Kích hoạt gói" và nhập mã này.\n' +
    '- Chưa có thiệp: tạo thiệp tại ' + DIA_CHI_WEB + '/tao-thiep/ (chọn "Tạo bằng mã").\n' +
    'Mỗi mã dùng cho một thiệp. Anh chị lưu lại link sửa thiệp để sửa về sau.';
  return { ok: true, ma: ma, tin: tin, han: han, goi: goi };
}

/* ---------- trang quản trị cửa hàng (/admin/) ---------- */
function datMatKhauQuanTri() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Mật khẩu trang quản trị', 'Đặt mật khẩu để đăng nhập trang ' + DIA_CHI_WEB + '/admin/.\n' +
    'Ít nhất 12 ký tự, có ít nhất 3 trong 4 loại: chữ thường, chữ hoa, số, ký tự đặc biệt.\n' +
    'Để trống rồi bấm OK để tắt trang quản trị.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var mk = String(r.getResponseText() || ''), pr = PropertiesService.getScriptProperties();
  if (!mk) { pr.deleteProperty('MK_QUAN_TRI'); ui.alert('Đã tắt trang quản trị.'); return; }
  var yeu = loiMatKhauYeu(mk); if (yeu) { ui.alert(yeu); return; }
  var muoi = maNgauNhien(16);
  pr.setProperty('MK_QUAN_TRI', muoi + ':' + bam(muoi + mk));
  ui.alert('Đã đặt mật khẩu. Đăng nhập tại ' + DIA_CHI_WEB + '/admin/');
}
/* mật khẩu quản trị: đủ dài, đủ loại ký tự, không chứa cụm phổ biến (trang quản trị chỉ có một lớp mật khẩu) */
var MK_PHO_BIEN = ['matkhau', 'password', 'passw0rd', 'admin', 'quantri', 'thiepcuoi', 'thiephy', 'qwerty', 'asdfgh', 'abc123', '123456', '654321', '000000', '111111', '123123', 'iloveyou', 'anhyeuem', 'emyeuanh'];
function loiMatKhauYeu(mk) {
  mk = String(mk || '');
  if (mk.length < 12) return 'Mật khẩu phải có ít nhất 12 ký tự.';
  if (mk.length > 128) return 'Mật khẩu tối đa 128 ký tự.';
  var loai = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter(function (r) { return r.test(mk); }).length;
  if (loai < 3) return 'Mật khẩu cần có ít nhất 3 trong 4 loại: chữ thường, chữ hoa, số, ký tự đặc biệt.';
  var thuong = khongDau(mk).replace(/-/g, '') || mk.toLowerCase();
  for (var i = 0; i < MK_PHO_BIEN.length; i++) if (thuong.indexOf(MK_PHO_BIEN[i]) >= 0) return 'Mật khẩu chứa cụm quá phổ biến (' + MK_PHO_BIEN[i] + '). Vui lòng chọn mật khẩu khác.';
  if (/(.)\1{3,}/.test(mk)) return 'Mật khẩu không được có một ký tự lặp lại từ 4 lần liền nhau.';
  if (/0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef/i.test(mk)) return 'Mật khẩu không được chứa dãy ký tự liên tiếp (1234, abcd…).';
  return '';
}
function bam(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}
function dungMatKhau(mk) {
  var luu = PropertiesService.getScriptProperties().getProperty('MK_QUAN_TRI');
  if (!luu || !mk) return false;
  var p = luu.split(':');
  return bam(p[0] + String(mk)) === p[1];
}
/* khoá tăng dần: gõ nhầm vài lần không bị khoá; dò mật khẩu liên tục thì khoá lâu dần (1, 5, 15, 30 phút) */
function phutKhoaQT(sai) { return sai < 5 ? 0 : sai < 8 ? 1 : sai < 11 ? 5 : sai < 14 ? 15 : 30; }
function ngayIso(v) { var d = docNgay(v); return d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd') : ''; }
function xuLyQuanTri(d) {
  var bo = CacheService.getScriptCache(), nay = Date.now(), khoaDen = parseInt(bo.get('qt-khoa-den') || '0', 10);
  if (khoaDen > nay) return { ok: false, loi: 'Nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau ' + Math.ceil((khoaDen - nay) / 60000) + ' phút.' };
  if (!PropertiesService.getScriptProperties().getProperty('MK_QUAN_TRI')) return { ok: false, loi: 'Chưa đặt mật khẩu quản trị. Mở Google Sheet → Thiệp cưới → Đặt mật khẩu trang quản trị cửa hàng.' };
  if (!dungMatKhau(d.matKhau)) {
    var sai = parseInt(bo.get('qt-sai') || '0', 10) + 1, phut = phutKhoaQT(sai);
    bo.put('qt-sai', String(sai), 21600); // nhớ số lần sai trong 6 giờ
    if (phut) bo.put('qt-khoa-den', String(nay + phut * 60000), phut * 60 + 30);
    Utilities.sleep(800);
    return { ok: false, loi: 'Sai mật khẩu.' + (phut ? ' Tạm khoá ' + phut + ' phút do nhập sai nhiều lần.' : ''), saiMatKhau: true };
  }
  if (bo.get('qt-sai')) { bo.put('qt-sai', '0', 1); bo.put('qt-khoa-den', '0', 1); } // đăng nhập đúng: xoá đếm sai
  var viec = String(d.viec || '');
  if (viec === 'dangNhap') return { ok: true };
  if (viec === 'ds') { try { donThuHetHan(TOI_DA_DON_THU); } catch (e) {} return dsQuanTri(); }
  if (viec === 'tatMaCuaHang') { PropertiesService.getScriptProperties().deleteProperty('MA_CUA_HANG'); return { ok: true }; }
  if (viec === 'capMa') return capMa(d.duLieu || {});
  if (viec === 'suaMa') return suaMa(String(d.ma || '').trim().toUpperCase(), d.duLieu || {});
  if (viec === 'capLaiMa') return capLaiMa(String(d.ma || '').trim().toUpperCase());
  if (viec === 'giaHanThu') return giaHanThu(cat(d.id, 60), parseInt(d.soNgay, 10));
  if (viec === 'luuCauHinhSP') return luuCauHinhSP(d.cauHinh);
  if (viec === 'xoaThiep') return xoaThiep(cat(d.id, 60), cat(d.lyDo, 300), String(d.xacNhan || '').trim());
  if (viec === 'chiaSe') {
    var id = cat(d.id, 60), gmail = String(d.gmail || '').trim(), dong = timDong(id);
    if (!dong) return { ok: false, loi: 'Không tìm thấy thiệp.' };
    if (!laEmail(gmail)) return { ok: false, loi: 'Gmail không hợp lệ.' };
    var ss = sheetRieng(id, dong) || taoSheetRieng(id, String(trang(TAB.QL).getRange(dong.dong, 3).getValue() || id));
    var loi = chiaSeSheet(ss, gmail);
    return loi ? { ok: false, loi: loi } : { ok: true, sheetUrl: ss.getUrl() };
  }
  return { ok: false, loi: 'Yêu cầu không hợp lệ.' };
}
function dsQuanTri() {
  var tz = Session.getScriptTimeZone(), gio = function (v) { var x = docNgay(v); return x ? Utilities.formatDate(x, tz, "yyyy-MM-dd'T'HH:mm") : ''; };
  var v = trang(TAB.MK).getDataRange().getValues(), thiep = dsThiep(), ma = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    var mk = { han: v[i][8], duocDung: v[i][9] }, id = String(v[i][4] || '').trim();
    ma.push({ ma: String(v[i][0]).trim(), ghiChu: String(v[i][1] || ''), gmail: String(v[i][2] || ''), ngayCap: gio(v[i][3]),
      idThiep: id, coThiep: !!(id && thiep.hasOwnProperty(id)), ngayDung: gio(v[i][5]), chuRe: String(v[i][6] || ''), coDau: String(v[i][7] || ''),
      han: ngayIso(v[i][8]), duocDung: !(v[i][9] === false || /^(false|0|không|khong|no)$/i.test(String(v[i][9]).trim())), khoa: loiKhoa(mk),
      goi: String(v[i][10] == null ? '' : v[i][10]).trim() });
  }
  var ql = trang(TAB.QL), n = ql.getLastRow(), the = [];
  if (n >= 2) {
    var a = ql.getRange(2, 1, n - 1, 4).getValues(), b = ql.getRange(2, 6, n - 1, 5).getValues();
    for (var j = 0; j < a.length; j++) if (a[j][0]) the.push({ id: String(a[j][0]).trim(), khoa: String(a[j][1]), ten: String(a[j][2] || ''),
      ngayTao: gio(a[j][3]), ngaySua: gio(b[j][0]), sheetUrl: b[j][1] ? 'https://docs.google.com/spreadsheets/d/' + String(b[j][1]).trim() + '/edit' : '',
      goi: String(b[j][2] || '').trim(), gmailChu: String(b[j][3] || ''), hanThu: ngayIso(b[j][4]) });
  }
  var dg = [], vd = trang(TAB.DG).getDataRange().getValues();
  for (var k = Math.max(1, vd.length - 500); k < vd.length; k++) if (vd[k][1]) dg.push({ thoiGian: gio(vd[k][0]), id: String(vd[k][1]), gmail: String(vd[k][2] || ''),
    loai: String(vd[k][3] || ''), sao: parseInt(vd[k][4], 10) || 0, thich: String(vd[k][5] || ''), canCai: String(vd[k][6] || ''), noiDung: String(vd[k][7] || ''), goi: String(vd[k][8] || '') });
  var don = [], vt = trang(TAB.TT).getDataRange().getValues();
  for (var q = Math.max(1, vt.length - 300); q < vt.length; q++) if (vt[q][1]) don.push({ thoiGian: gio(vt[q][0]), ma: String(vt[q][1]), id: String(vt[q][2]), goi: String(vt[q][3]),
    soTien: Number(vt[q][4]) || 0, trangThai: String(vt[q][5]), thoiGianTra: gio(vt[q][6]), soTienNhan: Number(vt[q][8]) || 0, gmail: String(vt[q][9] || ''), maKichHoat: String(vt[q][10] || ''), ghiChu: String(vt[q][11] || '') });
  return { ok: true, ma: ma.reverse(), thiep: the.reverse(), danhGia: dg.reverse(), donTT: don.reverse(), batTT: batTT(), diaChiWeb: DIA_CHI_WEB, soNgayThu: SO_NGAY_THU,
    coMaCuaHang: !!PropertiesService.getScriptProperties().getProperty('MA_CUA_HANG'),
    cauHinhSP: cauHinhSP(), dsTinhNang: TINH_NANG };
}
/* xoá hẳn một thiệp: thư mục Drive (ảnh, nhạc, Google Sheet riêng) vào thùng rác, xoá dòng QuanLy và dữ liệu khách mời
   (RSVP, LuuBut), đánh giá của thiệp; khoá mã khách đã dùng; ghi NhatKyXoa. Giữ ThanhToan để đối soát tiền. */
var DO_DAI_LY_DO_XOA = 5;
function xoaThiep(id, lyDo, xacNhan) {
  if (!id) return { ok: false, loi: 'Thiếu mã thiệp.' };
  if (xacNhan !== id) return { ok: false, loi: 'Mã thiệp nhập để xác nhận không khớp.' };
  if (lyDo.length < DO_DAI_LY_DO_XOA) return { ok: false, loi: 'Vui lòng nhập lý do xoá (tối thiểu ' + DO_DAI_LY_DO_XOA + ' ký tự).' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var kq;
  try { kq = xoaThiepNoiBo(id, lyDo); } finally { lock.releaseLock(); }
  if (kq.ok) guiTelegram('Đã xoá thiệp ' + id + (kq.ten ? ' (' + kq.ten + ')' : '') + '\nLý do: ' + lyDo +
    '\nĐã xoá ' + kq.soXacNhan + ' xác nhận, ' + kq.soLoiChuc + ' lời chúc; Drive: ' + kq.drive);
  return kq;
}
function xoaThiepNoiBo(id, lyDo) {
  var dong = timDong(id);
  if (!dong) return { ok: false, loi: 'Không tìm thấy thiệp ' + id + '. Có thể thiệp đã bị xoá.' };
  var ql = trang(TAB.QL), ten = String(ql.getRange(dong.dong, 3).getValue() || '');
  // 1. Drive trước: lỗi thì dừng, chưa xoá dữ liệu nào để còn thử lại
  var drive = 'không có thư mục';
  try {
    var it = DriveApp.getFoldersByName(THU_MUC_GOC);
    if (it.hasNext()) {
      var con = it.next().getFoldersByName(id), so = 0;
      while (con.hasNext()) { con.next().setTrashed(true); so++; }
      if (so) drive = 'đã chuyển thư mục vào thùng rác';
    }
    if (dong.sheet) { try { DriveApp.getFileById(dong.sheet).setTrashed(true); } catch (e1) {} } // Sheet riêng nằm ngoài thư mục (bản cũ)
  } catch (e) {
    return { ok: false, loi: 'Không xoá được ảnh trên Google Drive: ' + (e && e.message || e) + '. Chưa xoá dữ liệu nào, vui lòng thử lại.' };
  }
  // 2. dữ liệu trong Sheet quản lý
  var soXacNhan = xoaDongTheoId(TAB.RSVP, 2, id), soLoiChuc = xoaDongTheoId(TAB.LB, 2, id), soDanhGia = xoaDongTheoId(TAB.DG, 2, id);
  ql.deleteRow(dong.dong);
  baoDungLaiChiaSe(id, null);
  var mk = maCuaThiep(id), maKhach = '';
  if (mk) {
    var sh = trang(TAB.MK), ghiChu = String(sh.getRange(mk.dong, 2).getValue() || '');
    maKhach = String(sh.getRange(mk.dong, 1).getValue() || '');
    datTieuDeMaKhach();
    sh.getRange(mk.dong, 10).insertCheckboxes(); sh.getRange(mk.dong, 10).setValue(false);
    sh.getRange(mk.dong, 2).setValue(chongCongThuc(cat((ghiChu ? ghiChu + ' – ' : '') + 'Đã xoá thiệp ' + id, 120)));
  }
  var tk = trang(TAB.XOA);
  if (tk.getRange(1, COT.NhatKyXoa.length).getValue() !== COT.NhatKyXoa[COT.NhatKyXoa.length - 1]) tk.getRange(1, 1, 1, COT.NhatKyXoa.length).setValues([COT.NhatKyXoa]);
  tk.appendRow([new Date(), id, chongCongThuc(ten), thongTinGoi(dong).tenGoi, dong.gmailChu || (mk ? mk.gmail : ''), maKhach, chongCongThuc(lyDo),
    soXacNhan, soLoiChuc, soDanhGia, drive]);
  return { ok: true, id: id, ten: ten, soXacNhan: soXacNhan, soLoiChuc: soLoiChuc, soDanhGia: soDanhGia, drive: drive, maKhach: maKhach };
}
/* xoá các dòng có cột `cot` = id; gom các dòng liền nhau để gọi deleteRows ít lần */
function xoaDongTheoId(ten, cot, id) {
  var sh = trang(ten), n = sh.getLastRow(); if (n < 2) return 0;
  var v = sh.getRange(2, cot, n - 1, 1).getValues(), so = 0, cuoi = -1;
  for (var i = v.length - 1; i >= -1; i--) {
    var trung = i >= 0 && String(v[i][0]).trim() === id;
    if (trung) { if (cuoi < 0) cuoi = i; continue; }
    if (cuoi >= 0) { sh.deleteRows(i + 3, cuoi - i); so += cuoi - i; cuoi = -1; }
  }
  return so;
}
/* cấp lại mã cho khách (mất mã, lộ mã): mã mới giữ tên, Gmail, ghi chú, hạn, mã thiệp đặt trước; mã cũ bị khoá */
function capLaiMa(ma) {
  var mk = dsMaKhach()[ma];
  if (!mk) return { ok: false, loi: 'Không tìm thấy mã.' };
  if (mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã này đã tạo thiệp ' + mk.id + '. Gửi lại link thiệp cho khách thay vì cấp mã mới.' };
  var sh = trang(TAB.MK), ghiChu = String(sh.getRange(mk.dong, 2).getValue() || '');
  var kq = capMa({ chuRe: mk.chuRe, coDau: mk.coDau, gmail: mk.gmail, ghiChu: ghiChu, idThiep: mk.id, hanGiu: mk.han, boQuaTrungDatTruoc: true, goi: mk.goi });
  if (!kq.ok) return kq;
  datTieuDeMaKhach();
  sh.getRange(mk.dong, 10).insertCheckboxes(); sh.getRange(mk.dong, 10).setValue(false);
  sh.getRange(mk.dong, 2).setValue(chongCongThuc(cat((ghiChu ? ghiChu + ' – ' : '') + 'Đã cấp lại: ' + kq.ma, 120)));
  sh.getRange(mk.dong, 5).setValue('');
  return kq;
}
function suaMa(ma, o) {
  var mk = dsMaKhach()[ma];
  if (!mk) return { ok: false, loi: 'Không tìm thấy mã.' };
  datTieuDeMaKhach();
  var sh = trang(TAB.MK), r = mk.dong;
  if (o.hasOwnProperty('duocDung')) { sh.getRange(r, 10).insertCheckboxes(); sh.getRange(r, 10).setValue(!!o.duocDung); }
  if (o.hasOwnProperty('han')) {
    var h = String(o.han || '').trim(), m = h.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (h && !m) return { ok: false, loi: 'Hạn dùng không hợp lệ.' };
    sh.getRange(r, 9).setValue(m ? new Date(+m[1], +m[2] - 1, +m[3]) : '').setNumberFormat('dd/mm/yyyy');
  }
  if (o.hasOwnProperty('gmail')) { var g = String(o.gmail || '').trim(); if (g && !laEmail(g)) return { ok: false, loi: 'Gmail không hợp lệ.' }; sh.getRange(r, 3).setValue(g); }
  if (o.hasOwnProperty('ghiChu')) sh.getRange(r, 2).setValue(chongCongThuc(cat(o.ghiChu, 120)));
  if (o.hasOwnProperty('goi')) {
    var gm = String(o.goi || '').trim();
    if (gm && !GOI.hasOwnProperty(gm)) return { ok: false, loi: 'Gói không hợp lệ.' };
    if (mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã đã dùng cho thiệp, không đổi được gói.' };
    sh.getRange(r, 11).setValue(gm);
  }
  if (o.hasOwnProperty('chuRe')) sh.getRange(r, 7).setValue(chongCongThuc(cat(o.chuRe, 40)));
  if (o.hasOwnProperty('coDau')) sh.getRange(r, 8).setValue(chongCongThuc(cat(o.coDau, 40)));
  if (o.hasOwnProperty('idThiep')) {
    if (mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã đã tạo thiệp, không đổi được mã thiệp.' };
    var idm = String(o.idThiep || '').trim().toLowerCase();
    if (idm && !/^[a-z0-9][a-z0-9-]{2,39}$/.test(idm)) return { ok: false, loi: 'Mã thiệp chỉ gồm chữ thường không dấu, số, dấu gạch ngang, dài 3–40 ký tự.' };
    if (idm && dsThiep().hasOwnProperty(idm)) return { ok: false, loi: 'Mã thiệp ' + idm + ' đã có thiệp.' };
    sh.getRange(r, 5).setValue(idm);
  }
  return { ok: true };
}
function dsMaKhach() {
  var v = trang(TAB.MK).getDataRange().getValues(), m = {};
  for (var i = 1; i < v.length; i++) if (v[i][0]) m[String(v[i][0]).trim().toUpperCase()] = { dong: i + 1, gmail: String(v[i][2] || '').trim(),
    id: String(v[i][4] || '').trim(), chuRe: String(v[i][6] || '').trim(), coDau: String(v[i][7] || '').trim(), han: v[i][8], duocDung: v[i][9],
    goi: String(v[i][10] == null ? '' : v[i][10]).trim() };
  return m;
}
/* trạng thái mã / thiệp đọc từ MaKhach: han_dung trống = không giới hạn; duoc_dung trống = được dùng */
function docNgay(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? null : v;
  var m = String(v || '').trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
}
function loiKhoa(mk) {
  if (!mk) return '';
  var dd = mk.duocDung;
  if (dd === false || /^(false|0|không|khong|no)$/i.test(String(dd).trim())) return 'Thiệp đang tạm khoá. Vui lòng liên hệ cửa hàng.';
  var han = docNgay(mk.han);
  if (han) { var cuoi = new Date(han); cuoi.setHours(23, 59, 59, 999); if (new Date() > cuoi) return 'Thiệp đã hết hạn lưu trữ. Vui lòng liên hệ cửa hàng để gia hạn.'; }
  return '';
}
function maCuaThiep(id) { // dòng MaKhach đã tạo thiệp id (thiệp tạo hộ hoặc thiệp cũ không có mã thì không bị khoá)
  var ds = dsMaKhach();
  for (var k in ds) if (ds.hasOwnProperty(k) && ds[k].id === id) return ds[k];
  return null;
}
function loiKhoaThiep(id) { return loiKhoa(maCuaThiep(id)); }
function datTieuDe(tab) { // sheet tạo từ bản cũ chưa có các cột mới
  var sh = trang(tab), c = COT[tab];
  if (sh.getRange(1, c.length).getValue() !== c[c.length - 1]) sh.getRange(1, 1, 1, c.length).setValues([c]);
}
function datTieuDeMaKhach() { datTieuDe(TAB.MK); }
/* thiệp dùng thử: dong.goi === 'thu'; quá han_thu thì link thiệp không mở được (trang sửa thiệp vẫn mở để kích hoạt gói) */
function hetHanThu(dong) {
  if (!dong || dong.goi !== 'thu') return false;
  var h = docNgay(dong.hanThu); if (!h) return false;
  var cuoi = new Date(h); cuoi.setHours(23, 59, 59, 999);
  return new Date() > cuoi;
}
var LOI_HET_THU = 'Thiệp đang tạm khoá do hết hạn dùng thử. Vui lòng liên hệ cô dâu, chú rể.'; // khách mời đọc câu này
function loiXemThiep(id, dong) { return loiKhoaThiep(id) || (hetHanThu(dong) ? LOI_HET_THU : ''); }
function thongTinGoi(dong) {
  var goi = dong ? dong.goi : '';
  return { goi: goi, thu: goi === 'thu', tenGoi: goi === 'thu' ? 'Dùng thử' : (GOI[goi] || 'Đầy đủ'), hanThu: goi === 'thu' ? ngayIso(dong.hanThu) : '', hetHanThu: hetHanThu(dong),
    tinhNang: tinhNangCuaGoi(goi) };
}

/* ---------- cấu hình sản phẩm (trang quản trị → Cấu hình): ẩn/hiện mẫu thiệp, chức năng theo gói ----------
   Lưu ở Script Properties CAU_HINH_SP (JSON). Chưa cấu hình: mọi mẫu hiện, mọi gói đủ chức năng (như trước).
   Tắt chức năng không xoá nội dung khách đã nhập: chỉ ẩn khi khách mời xem thiệp và khoá ở trang sửa thiệp; bật lại là hiện lại.
   Mẫu bị ẩn: không chọn được khi tạo hoặc đổi mẫu; thiệp đang dùng mẫu đó vẫn xem và sửa bình thường. */
var TINH_NANG = [
  ['album', 'Album ảnh'], ['chuyenTinh', 'Chuyện tình yêu'], ['rsvp', 'Xác nhận tham dự'], ['luuBut', 'Sổ lưu bút'],
  ['mungCuoi', 'Hộp mừng cưới (mã QR)'], ['nhac', 'Nhạc nền'], ['tuyChinh', 'Đổi màu, phông chữ']
];
var GOI_CAU_HINH = ['thu', 'co-ban', 'nang-cao', 'cao-cap'];
var TOI_DA_SO_ANH = 200;
var LOI_MAU_AN = 'Mẫu thiệp này hiện không còn được cung cấp. Vui lòng chọn mẫu khác.';
function tinhNangDayDu() { var o = { soAnh: 0 }; TINH_NANG.forEach(function (t) { o[t[0]] = true; }); return o; } // soAnh 0 = không giới hạn
function chuanTinhNang(x) {
  var o = tinhNangDayDu(); x = x && typeof x === 'object' ? x : {};
  TINH_NANG.forEach(function (t) { if (x.hasOwnProperty(t[0])) o[t[0]] = x[t[0]] !== false; });
  var n = parseInt(x.soAnh, 10); o.soAnh = n > 0 ? Math.min(n, TOI_DA_SO_ANH) : 0;
  return o;
}
/* thư viện nhạc YouTube khách chọn ở trang sửa thiệp; null = chưa cấu hình, trang sửa thiệp dùng danh sách trong cau-hinh.json */
var TOI_DA_BAI_NHAC = 60;
function idYouTube(u) {
  var m = String(u || '').match(/^https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}
function chuanNhacSP(ds) {
  if (!Array.isArray(ds)) return null;
  var daCo = {}, ra = [];
  ds.forEach(function (b) {
    if (!b || typeof b !== 'object' || ra.length >= TOI_DA_BAI_NHAC) return;
    var ten = cat(String(b.ten || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim(), 100), id = idYouTube(b.url);
    if (!ten || !id || daCo[id]) return;
    daCo[id] = 1; ra.push({ ten: ten, url: 'https://www.youtube.com/watch?v=' + id });
  });
  return ra;
}
function chuanCauHinhSP(x) {
  x = x && typeof x === 'object' ? x : {};
  var tn = {}, daCo = {};
  GOI_CAU_HINH.forEach(function (g) { tn[g] = chuanTinhNang(x.tinhNang && x.tinhNang[g]); });
  var an = (Array.isArray(x.mauAn) ? x.mauAn : []).map(String).filter(function (m) {
    if (!/^[a-z0-9-]{2,30}$/.test(m) || daCo[m]) return false; daCo[m] = 1; return true;
  }).slice(0, 100);
  return { mauAn: an, tinhNang: tn, nhac: chuanNhacSP(x.nhac) };
}
function cauHinhSP() {
  var x = {};
  try { x = JSON.parse(PropertiesService.getScriptProperties().getProperty('CAU_HINH_SP') || '{}'); } catch (e) {}
  return chuanCauHinhSP(x);
}
function luuCauHinhSP(d) {
  var ch = chuanCauHinhSP(d);
  PropertiesService.getScriptProperties().setProperty('CAU_HINH_SP', JSON.stringify(ch));
  return { ok: true, cauHinh: ch, dsTinhNang: TINH_NANG };
}
/* thiệp tạo bằng mã cũ (không có gói) luôn đủ chức năng */
function tinhNangCuaGoi(goi, ch) { ch = ch || cauHinhSP(); return goi && ch.tinhNang.hasOwnProperty(goi) ? ch.tinhNang[goi] : tinhNangDayDu(); }
function mauDangAn(mau, ch) { return !!mau && (ch || cauHinhSP()).mauAn.indexOf(String(mau)) >= 0; }
/* ẩn phần gói không có trước khi trả thiệp cho khách mời xem (chỉ sửa bản sao gửi đi, không ghi vào trang tính) */
function apDungTinhNang(du, tn) {
  if (!du || !tn) return du;
  if (du.anh && Array.isArray(du.anh.album)) {
    if (!tn.album) du.anh.album = []; else if (tn.soAnh) du.anh.album = du.anh.album.slice(0, tn.soAnh);
  }
  if (!tn.chuyenTinh) du.chuyenTinhYeu = [];
  if (!tn.rsvp) du.rsvp = { bat: false };
  if (!tn.luuBut) du.luuBut = { bat: false };
  if (!tn.mungCuoi) { du.mungCuoi = []; delete du.loiMungCuoi; }
  if (!tn.nhac) delete du.nhac;
  if (!tn.tuyChinh && du.giaoDien) { delete du.giaoDien.mauNhan; delete du.giaoDien.fontTen; delete du.giaoDien.fontChu; }
  return du;
}

/* ---------- Google Sheet riêng của từng thiệp ---------- */
function taoSheetRieng(id, ten) {
  var ss = SpreadsheetApp.create('Thiệp cưới – ' + ten + ' (' + id + ')');
  [RIENG.RSVP, RIENG.LB].forEach(function (t, i) {
    var sh = i === 0 ? ss.getSheets()[0].setName(t.ten) : ss.insertSheet(t.ten);
    sh.getRange(1, 1, 1, t.cot.length).setValues([t.cot]).setFontWeight('bold').setBackground('#f4ead8');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, t.cot.length).protect().setDescription('Tiêu đề cột, không đổi').setWarningOnly(true);
  });
  var lb = ss.getSheetByName(RIENG.LB.ten);
  lb.setColumnWidth(3, 420);
  lb.getRange(1, 5).setValue('Bỏ tích ô "Hiện trên thiệp" để ẩn lời chúc khỏi thiệp.').setFontStyle('italic').setFontColor('#8a7a6a');
  ss.getSheetByName(RIENG.RSVP.ten).setColumnWidth(7, 320);
  DriveApp.getFileById(ss.getId()).moveTo(thuMucThiep(id));
  var d = timDong(id);
  if (d) {
    var ql = trang(TAB.QL);
    if (ql.getRange(1, C_SHEET).getValue() !== 'sheet') ql.getRange(1, C_SHEET).setValue('sheet');
    ql.getRange(d.dong, C_SHEET).setValue(ss.getId());
  }
  chuyenDuLieuCu(id, ss);
  return ss;
}
function sheetRieng(id, dong) {
  var d = dong || timDong(id);
  if (!d || !d.sheet) return null;
  try { return SpreadsheetApp.openById(d.sheet); } catch (e) { return null; }
}
function chiaSeSheet(ss, gmail) {
  try { ss.addEditor(gmail); return ''; } catch (e) { return 'Chưa chia sẻ được cho ' + gmail + ': ' + e; }
}
function chuyenDuLieuCu(id, ss) { // chép xác nhận, lời chúc đã có ở trang tính chung sang sheet riêng
  var v = trang(TAB.RSVP).getDataRange().getValues(), r = [];
  for (var i = 1; i < v.length; i++) if (String(v[i][1]) === id) r.push([v[i][0], v[i][2], v[i][3], v[i][4], v[i][5], v[i][6], v[i][7], v[i][8]]);
  if (r.length) ss.getSheetByName(RIENG.RSVP.ten).getRange(2, 1, r.length, 8).setValues(r);
  v = trang(TAB.LB).getDataRange().getValues(); r = [];
  for (i = 1; i < v.length; i++) if (String(v[i][1]) === id) r.push([v[i][0], v[i][2], v[i][3], !(v[i][4] === false || String(v[i][4]).toUpperCase() === 'FALSE')]);
  if (r.length) { var g = ss.getSheetByName(RIENG.LB.ten).getRange(2, 1, r.length, 4); g.setValues(r); g.offset(0, 3, r.length, 1).insertCheckboxes(); }
}
function sheetDongDangChon() {
  var ui = SpreadsheetApp.getUi(), sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== TAB.QL) { ui.alert('Hãy chọn một dòng trong trang tính QuanLy.'); return; }
  var dong = sh.getActiveRange().getRow();
  if (dong < 2) { ui.alert('Hãy chọn một dòng thiệp (từ dòng 2).'); return; }
  var id = String(sh.getRange(dong, 1).getValue()).trim(), ss = sheetRieng(id);
  if (!ss) ss = taoSheetRieng(id, String(sh.getRange(dong, 3).getValue() || id));
  var r = ui.prompt('Google Sheet riêng của thiệp ' + id, 'Sheet: ' + ss.getUrl() + '\n\nNhập Gmail của cô dâu hoặc chú rể để chia sẻ quyền chỉnh sửa ' +
    '(để trống rồi bấm OK nếu không chia sẻ thêm).', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var gmail = String(r.getResponseText() || '').trim();
  if (!gmail) return;
  if (!laEmail(gmail)) { ui.alert('Gmail không hợp lệ.'); return; }
  var loi = chiaSeSheet(ss, gmail);
  ui.alert(loi || 'Đã chia sẻ Google Sheet cho ' + gmail + '. Google gửi email mời kèm link cho khách.');
}
function ghiXacNhan(id, dong, hang) { // hang: [thoi_gian, ten, sdt, tham_du, so_nguoi, ben, loi_nhan, khach_link]
  var ss = sheetRieng(id, dong);
  if (ss) ss.getSheetByName(RIENG.RSVP.ten).appendRow(hang);
  else trang(TAB.RSVP).appendRow([hang[0], id].concat(hang.slice(1)));
}
function ghiLoiChuc(id, dong, hang) { // hang: [thoi_gian, ten, loi_chuc]
  var ss = sheetRieng(id, dong);
  if (!ss) { trang(TAB.LB).appendRow([hang[0], id, hang[1], hang[2], true]); return; }
  var sh = ss.getSheetByName(RIENG.LB.ten);
  sh.appendRow(hang.concat([true]));
  var cuoi = sh.getLastRow(), dau = Math.max(2, cuoi - 9); // các ô này đều là TRUE/FALSE, gắn ô tích không đổi giá trị
  sh.getRange(dau, 4, cuoi - dau + 1, 1).insertCheckboxes();
}
function docRieng(ss, t) {
  var sh = ss.getSheetByName(t.ten), n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, t.cot.length).getValues();
}
function hienLoiChuc(x) { return !(x === false || String(x).toUpperCase() === 'FALSE'); }

function datMaCuaHang() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Đặt mã cửa hàng', 'Khách nhập đúng mã này ở trang /tao-thiep/ mới tạo được thiệp mới (4–30 ký tự).\n' +
    'Ai biết mã này đều tạo được thiệp đủ tính năng mà không cần thanh toán. Chỉ bật khi thật cần, dùng mã dài, khó đoán và đổi định kỳ.\n' +
    'Để trống rồi bấm OK để tắt mã cửa hàng (mã kích hoạt riêng của từng khách vẫn dùng được).', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var ma = String(r.getResponseText() || '').trim(), pr = PropertiesService.getScriptProperties();
  if (!ma) { pr.deleteProperty('MA_CUA_HANG'); ui.alert('Đã tắt mã cửa hàng. Mã kích hoạt riêng của từng khách vẫn dùng được.'); return; }
  if (ma.length < 4 || ma.length > 30) { ui.alert('Mã phải dài từ 4 đến 30 ký tự.'); return; }
  pr.setProperty('MA_CUA_HANG', ma);
  ui.alert('Đã đặt mã cửa hàng. Khách tạo thiệp tại ' + DIA_CHI_WEB + '/tao-thiep/');
}

/* khách tự tạo thiệp bằng mã cửa hàng — có giới hạn chống dò mã */
function khachTaoThiep(d) {
  var bo = CacheService.getScriptCache(), sai = parseInt(bo.get('sai-ma') || '0', 10);
  if (sai >= 10) return { ok: false, loi: 'Nhập sai mã quá nhiều lần. Vui lòng thử lại sau 30 phút.' };
  var nhap = String(d.maCuaHang || '').trim(), maChung = PropertiesService.getScriptProperties().getProperty('MA_CUA_HANG');
  var mk = dsMaKhach()[nhap.toUpperCase()] || null;
  if (!mk && !(maChung && nhap === maChung)) {
    bo.put('sai-ma', String(sai + 1), 1800);
    Utilities.sleep(800);
    return { ok: false, loi: 'Mã tạo thiệp không đúng.' };
  }
  var khoaMa = loiKhoa(mk);
  if (khoaMa) return { ok: false, loi: khoaMa.replace('Thiệp đang tạm khoá', 'Mã này đang tạm khoá').replace('Thiệp đã hết hạn lưu trữ', 'Mã này đã hết hạn') };
  // cột id_thiep: thiệp đã tạo bằng mã này, hoặc mã thiệp người bán điền sẵn cho khách (chưa có thiệp)
  if (mk && mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã này đã dùng để tạo thiệp ' + mk.id + '. Vui lòng mở thiệp bằng link sửa thiệp đã lưu.' };
  // khách điền thì dùng thông tin khách điền, để trống thì lấy thông tin cửa hàng đã ghi khi cấp mã
  var gmail = String(d.gmail || '').trim() || (mk ? mk.gmail : '');
  if (gmail && !laEmail(gmail)) return { ok: false, loi: 'Gmail không hợp lệ.' };
  var soTao = parseInt(bo.get('so-tao') || '0', 10);
  if (soTao >= 30) return { ok: false, loi: 'Đã tạo quá nhiều thiệp trong giờ này. Vui lòng thử lại sau.' };
  var chuRe = cat(d.chuRe, 40) || (mk ? cat(mk.chuRe, 40) : ''), coDau = cat(d.coDau, 40) || (mk ? cat(mk.coDau, 40) : '');
  if (!chuRe || !coDau) return { ok: false, loi: 'Cửa hàng chưa ghi tên cô dâu chú rể cho mã này. Vui lòng nhập tên chú rể và tên cô dâu.', canTen: true };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var maDat = '';
    if (mk) {
      mk = dsMaKhach()[nhap.toUpperCase()];
      if (mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã này đã dùng để tạo thiệp ' + mk.id + '.' };
      maDat = /^[a-z0-9][a-z0-9-]{2,39}$/.test(mk.id) ? mk.id : '';
    }
    if (mauDangAn(cat(d.mau, 20))) return { ok: false, loi: LOI_MAU_AN };
    var t = taoThiep(chuRe, coDau, cat(d.mau, 20), maDat, gmail, { goi: mk ? mk.goi : '' });
    if (mk) { // ghi ngược lại vào MaKhach: Gmail, thiệp đã tạo, ngày dùng, tên chú rể, cô dâu
      datTieuDeMaKhach();
      var sh = trang(TAB.MK);
      sh.getRange(mk.dong, 3).setValue(gmail);
      sh.getRange(mk.dong, 5, 1, 4).setValues([[t.id, new Date(), chongCongThuc(chuRe), chongCongThuc(coDau)]]);
    }
  } finally { lock.releaseLock(); }
  bo.put('so-tao', String(soTao + 1), 3600);
  if (gmail) emailKichHoat(gmail, { id: t.id, khoa: t.khoa, ten: chuRe + ' & ' + coDau, tenGoi: mk && GOI[mk.goi] ? GOI[mk.goi] : '', han: mk ? mk.han : '', taoMoi: true });
  guiTelegram('Thiệp mới tạo bằng mã\nMã: ' + (mk ? nhap.toUpperCase() : 'mã cửa hàng') + (mk && GOI[mk.goi] ? ' (gói ' + GOI[mk.goi] + ')' : '') +
    '\nCô dâu chú rể: ' + chuRe + ' & ' + coDau + (gmail ? '\nGmail: ' + gmail : '') + '\nXem thiệp: ' + DIA_CHI_WEB + '/t/' + encodeURIComponent(t.id) + '/');
  return { ok: true, id: t.id, khoa: t.khoa, coSheet: !!gmail && !t.loiChiaSe };
}

function layLinkDongDangChon() {
  var sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== TAB.QL) { SpreadsheetApp.getUi().alert('Hãy chọn một dòng trong trang tính QuanLy.'); return; }
  var dong = sh.getActiveRange().getRow();
  if (dong < 2) { SpreadsheetApp.getUi().alert('Hãy chọn một dòng thiệp (từ dòng 2).'); return; }
  var v = sh.getRange(dong, 1, 1, 2).getValues()[0];
  hienLink(String(v[0]), String(v[1]));
}

function hienLink(id, khoa) {
  var tao = DIA_CHI_WEB + '/tao-thiep/?id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa);
  var xem = DIA_CHI_WEB + '/t/' + encodeURIComponent(id) + '/';
  var ql = DIA_CHI_WEB + '/quan-ly/?id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa);
  var ss = sheetRieng(id);
  var tinNhan = 'Link tạo và sửa thiệp của anh chị (giữ riêng, không gửi cho khách mời):\n' + tao +
    '\n\nLink thiệp để gửi khách mời:\n' + xem + '\n\nTrang quản lý (tạo link mời theo tên, xem danh sách xác nhận):\n' + ql +
    (ss ? '\n\nGoogle Sheet riêng (xác nhận tham dự, lời chúc; mở bằng Gmail đã đăng ký với cửa hàng):\n' + ss.getUrl() : '');
  var html = HtmlService.createHtmlOutput('<div style="font:14px sans-serif"><p>Mã thiệp: <b>' + id + '</b></p>' +
    '<p>Sao chép tin nhắn dưới đây gửi cho khách qua Zalo:</p><textarea style="width:100%;height:220px" onclick="this.select()">' +
    tinNhan.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</textarea></div>').setWidth(520).setHeight(380);
  SpreadsheetApp.getUi().showModalDialog(html, 'Link thiệp cho khách');
}

/* ---------- thông báo Telegram cho chủ cửa hàng ---------- */
function ngayVN(v) { var d = docNgay(v); return d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'dd/MM/yyyy') : ''; }
function caiTelegram() { // menu: dán token bot, tự tìm chat của chủ cửa hàng từ tin nhắn /start gần nhất, gửi tin thử
  var ui = SpreadsheetApp.getUi(), pr = PropertiesService.getScriptProperties();
  var r = ui.prompt('Cài thông báo Telegram', 'Bước 1: mở bot trên Telegram, bấm Start (hoặc gửi /start).\n' +
    'Bước 2: dán token bot do BotFather cấp vào ô dưới rồi bấm OK.\nĐể trống rồi bấm OK để tắt thông báo.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var tk = String(r.getResponseText() || '').trim();
  if (!tk) { pr.deleteProperty('TG_TOKEN'); pr.deleteProperty('TG_CHAT'); ui.alert('Đã tắt thông báo Telegram.'); return; }
  var kq = timChatTelegram(tk);
  if (kq.loi) { ui.alert(kq.loi); return; }
  pr.setProperty('TG_TOKEN', tk); pr.setProperty('TG_CHAT', kq.chat);
  var daGui = guiTelegram('Đã bật thông báo cho ' + DIA_CHI_WEB + '. Bot sẽ báo khi có khách đăng nhập dùng thử, tạo thiệp, kích hoạt gói, đặt thiệp hoặc gửi lời nhắn.');
  ui.alert(daGui ? 'Đã bật thông báo Telegram cho ' + kq.ten + '. Bot vừa gửi một tin thử.' : 'Đã lưu nhưng chưa gửi được tin thử. Kiểm tra lại bot.');
}
function timChatTelegram(tk) {
  if (!/^\d{6,}:[A-Za-z0-9_-]{30,}$/.test(tk)) return { loi: 'Token không đúng định dạng (dạng 123456789:ABC...).' };
  var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/getUpdates', { muteHttpExceptions: true }), j = {};
  try { j = JSON.parse(res.getContentText()); } catch (e) {}
  if (!j.ok) return { loi: 'Token không đúng hoặc bot đã bị xoá. Kiểm tra lại token trong BotFather.' };
  for (var i = (j.result || []).length - 1; i >= 0; i--) {
    var m = j.result[i].message || j.result[i].edited_message;
    if (m && m.chat && m.chat.type === 'private') return { chat: String(m.chat.id), ten: [m.chat.first_name, m.chat.last_name].filter(Boolean).join(' ') || 'tài khoản Telegram của bạn' };
  }
  return { loi: 'Chưa thấy tin nhắn nào gửi tới bot. Mở bot trên Telegram, bấm Start (hoặc gửi /start), rồi chạy lại mục này.' };
}
/* chạy tay trong trình soạn thảo khi bot không báo: xem đã lưu token, chat chưa (không in token), bot còn hoạt động không, gửi tin thử */
function kiemTraTelegram() {
  var pr = PropertiesService.getScriptProperties(), tk = pr.getProperty('TG_TOKEN'), chat = pr.getProperty('TG_CHAT');
  Logger.log('Token: ' + (tk ? 'đã lưu' : 'chưa lưu') + '. Chat: ' + (chat ? 'đã lưu' : 'chưa lưu') + '.');
  if (!tk) { Logger.log('Chạy menu Thiệp cưới → Cài thông báo Telegram trong Google Sheet.'); return; }
  var me = {}; try { me = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/getMe', { muteHttpExceptions: true }).getContentText()); } catch (e) {}
  Logger.log(me.ok ? 'Bot hoạt động: @' + me.result.username : 'Token không dùng được: ' + (me.description || 'không rõ lỗi'));
  if (!me.ok) return;
  if (!chat) {
    var kq = timChatTelegram(tk);
    Logger.log(kq.loi || 'Tìm thấy chat của ' + kq.ten + ', đã lưu.');
    if (!kq.chat) return;
    pr.setProperty('TG_CHAT', kq.chat); chat = kq.chat;
  }
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/sendMessage', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: 'Tin thử từ máy chủ thiệp cưới ' + DIA_CHI_WEB + '. Thông báo đang hoạt động.' }) });
  var j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
  Logger.log(j.ok ? 'Đã gửi tin thử.' : 'Gửi thất bại (' + r.getResponseCode() + '): ' + (j.description || ''));
}
/* gửi tin cho chủ cửa hàng; chưa cài thì bỏ qua; lỗi mạng không làm hỏng việc chính */
function guiTelegram(noiDung) {
  var pr = PropertiesService.getScriptProperties(), tk = pr.getProperty('TG_TOKEN'), chat = pr.getProperty('TG_CHAT');
  if (!tk || !chat) return false;
  try {
    var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/sendMessage', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ chat_id: chat, text: String(noiDung).slice(0, 4000), disable_web_page_preview: true }) });
    return r.getResponseCode() === 200;
  } catch (e) { return false; }
}

/* ---------- dùng thử bằng tài khoản Google ---------- */
/* chạy tay một lần trong trình soạn thảo Apps Script để cấp quyền "Kết nối với dịch vụ bên ngoài" (tích đủ các ô quyền khi Google hỏi) */
function capQuyenKetNoi() {
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=kiem-tra', { muteHttpExceptions: true });
  Logger.log('Đã có quyền kết nối dịch vụ bên ngoài (mã phản hồi ' + r.getResponseCode() + ').');
}
function clientIdGoogle() { return String(PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID') || GOOGLE_CLIENT_ID || '').trim(); }
/* kiểm tra mã đăng nhập (ID token) Google gửi từ trình duyệt: đúng ứng dụng, đúng người, còn hạn, Gmail đã xác minh */
function xacThucGoogle(token) {
  var cid = clientIdGoogle();
  if (!cid) return { loi: 'Cửa hàng chưa bật đăng nhập Google.' };
  token = String(token || '');
  if (!token || token.length > 4096) return { loi: 'Phiên đăng nhập Google không hợp lệ. Vui lòng đăng nhập lại.' };
  var bo = CacheService.getScriptCache(), khoaBo = 'gg-' + bam(token).slice(0, 40), daCo = bo.get(khoaBo);
  if (daCo) return JSON.parse(daCo);
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return { loi: 'Phiên đăng nhập Google không hợp lệ. Vui lòng đăng nhập lại.' };
  var p = JSON.parse(r.getContentText());
  if (p.aud !== cid || !/^(https:\/\/)?accounts\.google\.com$/.test(String(p.iss)) || String(p.email_verified) !== 'true' || !p.email ||
      Number(p.exp) * 1000 < Date.now()) return { loi: 'Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại.' };
  var kq = { email: String(p.email).toLowerCase(), ten: cat(p.name, 80) };
  bo.put(khoaBo, JSON.stringify(kq), Math.max(60, Math.min(1800, Math.floor(Number(p.exp) - Date.now() / 1000))));
  return kq;
}
/* thiệp của một Gmail: thiệp dùng thử tạo bằng Gmail đó và thiệp tạo bằng mã có ghi Gmail đó */
function thiepCuaGmail(email) {
  var sh = trang(TAB.QL), n = sh.getLastRow(), ds = [], theoMa = {};
  var mk = dsMaKhach();
  for (var k in mk) if (mk.hasOwnProperty(k) && mk[k].id && mk[k].gmail.toLowerCase() === email) theoMa[mk[k].id] = 1;
  if (n < 2) return ds;
  var a = sh.getRange(2, 1, n - 1, 4).getValues(), g = sh.getRange(2, C_SHEET, n - 1, 4).getValues();
  for (var i = 0; i < a.length; i++) {
    var id = String(a[i][0]).trim(); if (!id) continue;
    if (String(g[i][2] || '').trim().toLowerCase() !== email && !theoMa[id]) continue;
    var dong = { goi: String(g[i][1] || '').trim(), hanThu: g[i][3] }, tt = thongTinGoi(dong);
    ds.push({ id: id, khoa: String(a[i][1]), ten: String(a[i][2] || ''), goi: tt.goi, tenGoi: tt.tenGoi, hanThu: tt.hanThu, hetHanThu: tt.hetHanThu, khoaMa: loiKhoaThiep(id) });
  }
  return ds.reverse();
}
function soThiepThu(ds) { return ds.filter(function (t) { return t.goi === 'thu'; }).length; }
function dangNhapGoogle(d) {
  var gg = xacThucGoogle(d.token); if (gg.loi) return { ok: false, loi: gg.loi, dangNhapLai: true };
  var ds = thiepCuaGmail(gg.email);
  if (!ds.length) { // tài khoản chưa có thiệp: báo một lần mỗi 6 giờ cho mỗi Gmail
    var bo = CacheService.getScriptCache(), k = 'tg-dn-' + bam(gg.email).slice(0, 32);
    if (!bo.get(k)) { bo.put(k, '1', 21600); guiTelegram('Khách mới đăng nhập Google để dùng thử\nGmail: ' + gg.email + (gg.ten ? '\nTên: ' + gg.ten : '')); }
  }
  return { ok: true, email: gg.email, ten: gg.ten, thiep: ds, conLuotThu: Math.max(0, TOI_DA_THU_MOI_GMAIL - soThiepThu(ds)), soNgayThu: SO_NGAY_THU };
}
function taoThiepDungThu(d) {
  var gg = xacThucGoogle(d.token); if (gg.loi) return { ok: false, loi: gg.loi, dangNhapLai: true };
  var bo = CacheService.getScriptCache(), soTao = parseInt(bo.get('so-thu') || '0', 10);
  if (soTao >= 60) return { ok: false, loi: 'Đang có quá nhiều thiệp dùng thử được tạo. Vui lòng thử lại sau ít phút.' };
  var chuRe = cat(d.chuRe, 40) || 'Chú rể', coDau = cat(d.coDau, 40) || 'Cô dâu';
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (soThiepThu(thiepCuaGmail(gg.email)) >= TOI_DA_THU_MOI_GMAIL)
      return { ok: false, loi: 'Mỗi tài khoản Google tạo được tối đa ' + TOI_DA_THU_MOI_GMAIL + ' thiệp dùng thử. Vui lòng mở thiệp đã tạo hoặc mua gói.' };
    if (mauDangAn(cat(d.mau, 20))) return { ok: false, loi: LOI_MAU_AN };
    var t = taoThiep(chuRe, coDau, cat(d.mau, 20), '', '', { thu: true, gmailChu: gg.email });
  } finally { lock.releaseLock(); }
  bo.put('so-thu', String(soTao + 1), 3600);
  emailDungThu(gg.email, { id: t.id, khoa: t.khoa, ten: chuRe + ' & ' + coDau, hanThu: t.hanThu });
  guiTelegram('Thiệp dùng thử mới\nGmail: ' + gg.email + '\nCô dâu chú rể: ' + chuRe + ' & ' + coDau + '\nMã thiệp: ' + t.id +
    '\nHết hạn dùng thử: ' + ngayVN(t.hanThu) + '\nXem thiệp: ' + DIA_CHI_WEB + '/t/' + encodeURIComponent(t.id) + '/');
  return { ok: true, id: t.id, khoa: t.khoa, hanThu: ngayIso(t.hanThu), soNgayThu: SO_NGAY_THU };
}
/* khách nhập mã kích hoạt trong trang sửa thiệp: thiệp dùng thử thành thiệp theo gói của mã, giữ nguyên nội dung và link */
function kichHoatGoi(d, id) {
  var dong = dungKhoa(id, d.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var bo = CacheService.getScriptCache(), sai = parseInt(bo.get('sai-ma') || '0', 10);
  if (sai >= 10) return { ok: false, loi: 'Nhập sai mã quá nhiều lần. Vui lòng thử lại sau 30 phút.' };
  if (dong.goi !== 'thu') return { ok: false, loi: 'Thiệp đã được kích hoạt.' };
  var ma = String(d.ma || '').trim().toUpperCase(), mk = dsMaKhach()[ma];
  if (!mk) { bo.put('sai-ma', String(sai + 1), 1800); Utilities.sleep(800); return { ok: false, loi: 'Mã kích hoạt không đúng.' }; }
  var khoaMa = loiKhoa(mk);
  if (khoaMa) return { ok: false, loi: khoaMa.replace('Thiệp đang tạm khoá', 'Mã này đang tạm khoá').replace('Thiệp đã hết hạn lưu trữ', 'Mã này đã hết hạn') };
  var ds = dsThiep();
  if (mk.id && ds.hasOwnProperty(mk.id) && mk.id !== id) return { ok: false, loi: 'Mã này đã dùng cho thiệp khác.' };
  return kichHoatNoiBo(id, ma, '');
}
/* gắn mã vào thiệp dùng thử (đã kiểm tra mã hợp lệ): dùng chung cho nhập mã và thanh toán online */
function kichHoatNoiBo(id, ma, nguon, thanhToan) {
  var mk, dong, ql, gmail;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    mk = dsMaKhach()[ma]; dong = timDong(id);
    if (!mk || !dong) return { ok: false, loi: 'Không tìm thấy thiệp hoặc mã.' };
    if (dong.goi !== 'thu') return { ok: false, loi: 'Thiệp đã được kích hoạt.' };
    if (mk.id && dsThiep().hasOwnProperty(mk.id) && mk.id !== id) return { ok: false, loi: 'Mã này đã dùng cho thiệp khác.' };
    ql = trang(TAB.QL); var du = {};
    try { du = JSON.parse(ql.getRange(dong.dong, C_DU_LIEU).getValue() || '{}'); } catch (e) {}
    gmail = mk.gmail || dong.gmailChu;
    datTieuDe(TAB.MK); datTieuDe(TAB.QL);
    var mkSh = trang(TAB.MK);
    mkSh.getRange(mk.dong, 3).setValue(gmail);
    mkSh.getRange(mk.dong, 5, 1, 4).setValues([[id, new Date(), chongCongThuc(cat(du.chuRe && du.chuRe.ten, 40) || mk.chuRe), chongCongThuc(cat(du.coDau && du.coDau.ten, 40) || mk.coDau)]]);
    ql.getRange(dong.dong, C_GOI).setValue(mk.goi || '');
    ql.getRange(dong.dong, C_HAN_THU).setValue('');
  } finally { lock.releaseLock(); }
  moLaiChiaSeThu(id);
  var coSheet = false;
  try {
    var ss = sheetRieng(id) || taoSheetRieng(id, String(ql.getRange(dong.dong, 3).getValue() || id));
    coSheet = !!gmail && !chiaSeSheet(ss, gmail);
  } catch (e) {}
  var tt = thongTinGoi({ goi: mk.goi || '' });
  if (gmail) emailKichHoat(gmail, { id: id, khoa: dong.khoa, ten: String(ql.getRange(dong.dong, 3).getValue() || id), tenGoi: tt.tenGoi, han: mk.han, thanhToan: thanhToan || null });
  guiTelegram('Kích hoạt gói ' + tt.tenGoi + (nguon ? ' (' + nguon + ')' : '') + '\nMã: ' + ma + '\nThiệp: ' + id + (gmail ? '\nGmail: ' + gmail : '') +
    (mk.han ? '\nLưu trữ đến: ' + ngayVN(mk.han) : '') + '\nXem thiệp: ' + DIA_CHI_WEB + '/t/' + encodeURIComponent(id) + '/');
  return { ok: true, goi: tt.goi, tenGoi: tt.tenGoi, han: ngayIso(mk.han), coSheet: coSheet, tinhNang: tt.tinhNang };
}
/* ---------- email gửi khách (mẫu chuẩn, HTML kèm bản chữ thường) ---------- */
function tenCuaHang() { return PropertiesService.getScriptProperties().getProperty('TEN_CUA_HANG') || TEN_CUA_HANG; }
function zaloCuaHang() { return String(PropertiesService.getScriptProperties().getProperty('ZALO_CUA_HANG') || ZALO_CUA_HANG).replace(/\D/g, ''); }
function escH(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function linkThiepCua(id, khoa) {
  return { sua: DIA_CHI_WEB + '/tao-thiep/?id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa), xem: DIA_CHI_WEB + '/t/' + encodeURIComponent(id) + '/',
    ql: DIA_CHI_WEB + '/quan-ly/?id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa) };
}
/* o = { tieuDe, moDau: [đoạn], nut: [[chữ, link, chính?]], bang: [[nhãn, giá trị]], buoc: [chữ], luuY: [chữ] } */
function mauEmail(o) {
  var ch = tenCuaHang(), zalo = zaloCuaHang();
  var nut = (o.nut || []).map(function (n) {
    return '<a href="' + escH(n[1]) + '" style="display:inline-block;margin:0 6px 10px 0;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;' +
      (n[2] ? 'background:#a8243a;color:#ffffff;border:1px solid #a8243a;' : 'background:#ffffff;color:#a8243a;border:1px solid #e2c9cd;') + '">' + escH(n[0]) + '</a>';
  }).join('');
  var bang = (o.bang || []).length ? '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:6px 0 18px;border-collapse:collapse;font-size:14px">' +
    o.bang.map(function (b) { return '<tr><td style="padding:9px 0;border-bottom:1px solid #f0e6df;color:#7d6f68;width:42%">' + escH(b[0]) + '</td><td style="padding:9px 0;border-bottom:1px solid #f0e6df;color:#2b2523;font-weight:600">' + escH(b[1]) + '</td></tr>'; }).join('') + '</table>' : '';
  var buoc = (o.buoc || []).length ? '<p style="margin:18px 0 8px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#a8243a">Các bước tiếp theo</p><ol style="margin:0 0 16px;padding-left:20px;color:#3d3430;font-size:14px;line-height:1.6">' +
    o.buoc.map(function (b) { return '<li style="margin:0 0 6px">' + escH(b) + '</li>'; }).join('') + '</ol>' : '';
  var luuY = (o.luuY || []).length ? '<div style="margin:16px 0 0;padding:12px 14px;border-radius:8px;background:#fff6e0;color:#4a3a12;font-size:13px;line-height:1.55">' +
    o.luuY.map(function (x) { return '<p style="margin:0 0 4px">' + escH(x) + '</p>'; }).join('') + '</div>' : '';
  var html = '<!doctype html><html lang="vi"><body style="margin:0;padding:0;background:#f4f1ee">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ee;padding:24px 12px"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">' +
    '<tr><td style="background:#231c1b;padding:18px 24px;color:#ffffff;font-size:16px;font-weight:700">' + escH(ch) + '</td></tr>' +
    '<tr><td style="padding:26px 24px 8px">' +
      '<h1 style="margin:0 0 14px;font-size:21px;line-height:1.35;color:#2b2523;font-family:Georgia,serif;font-weight:600">' + escH(o.tieuDe) + '</h1>' +
      (o.moDau || []).map(function (x) { return '<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#3d3430">' + escH(x) + '</p>'; }).join('') +
      bang + (nut ? '<div style="margin:4px 0 6px">' + nut + '</div>' : '') + buoc + luuY +
    '</td></tr>' +
    '<tr><td style="padding:18px 24px 24px;color:#8a7d76;font-size:12px;line-height:1.6;border-top:1px solid #f0e6df">' +
      'Cần hỗ trợ: Zalo ' + escH(zalo) + ' · <a href="' + escH(DIA_CHI_WEB) + '" style="color:#a8243a">' + escH(DIA_CHI_WEB.replace(/^https?:\/\//, '')) + '</a><br>' +
      'Email này được gửi tự động từ ' + escH(ch) + '. Vui lòng không chia sẻ link sửa thiệp cho người khác.' +
    '</td></tr></table></td></tr></table></body></html>';
  var chu = [o.tieuDe, ''].concat(o.moDau || []).concat((o.bang || []).map(function (b) { return b[0] + ': ' + b[1]; })).concat([''])
    .concat((o.nut || []).map(function (n) { return n[0] + ': ' + n[1]; })).concat((o.buoc || []).length ? ['', 'Các bước tiếp theo:'] : [])
    .concat((o.buoc || []).map(function (b, i) { return (i + 1) + '. ' + b; })).concat(o.luuY || []).concat(['', 'Cần hỗ trợ: Zalo ' + zalo + ' · ' + DIA_CHI_WEB]).join('\n');
  return { html: html, chu: chu };
}
var LOI_EMAIL = '';
function guiEmail(den, tieuDe, m) {
  if (!laEmail(den)) { LOI_EMAIL = 'Địa chỉ email không hợp lệ.'; return false; }
  try { MailApp.sendEmail({ to: den, subject: tieuDe, htmlBody: m.html, body: m.chu, name: tenCuaHang() }); return true; }
  catch (e) { LOI_EMAIL = String(e && e.message || e); return false; } // chưa cấp quyền gửi email hoặc hết hạn mức trong ngày: không làm hỏng việc chính
}
function noiDungEmailDungThu(t) {
  var l = linkThiepCua(t.id, t.khoa), han = ngayVN(t.hanThu);
  return mauEmail({
    tieuDe: 'Thiệp dùng thử đã sẵn sàng',
    moDau: ['Chào anh chị,', tenCuaHang() + ' xin gửi thông tin thiệp cưới dùng thử của ' + t.ten + '. Anh chị được dùng đầy đủ tính năng' + (han ? ' đến hết ngày ' + han : '') + ', không cần thanh toán.'],
    bang: [['Mã thiệp', t.id], ['Hạn dùng thử', han || 'Theo thông báo trên trang']],
    nut: [['Mở trang sửa thiệp', l.sua, true], ['Xem thiệp', l.xem]],
    buoc: ['Mở trang sửa thiệp, chọn mẫu, nhập thông tin hai bên gia đình, sự kiện và tải ảnh.', 'Bấm Lưu thiệp sau mỗi lần sửa.',
      'Bấm Xem thiệp để kiểm tra trên điện thoại.', 'Khi ưng ý, bấm Kích hoạt gói trong trang sửa thiệp để thanh toán online; thiệp giữ nguyên nội dung và đường link.'],
    luuY: ['Bản dùng thử có dải "Bản xem thử" trên thiệp và chưa dùng được link mời theo tên khách.',
      'Anh chị có thể mở lại thiệp bất cứ lúc nào bằng link trên, hoặc đăng nhập Google tại ' + DIA_CHI_WEB.replace(/^https?:\/\//, '') + '/tao-thiep/.']
  });
}
function noiDungEmailKichHoat(o) {
  var l = linkThiepCua(o.id, o.khoa), han = ngayVN(o.han), bang = [['Mã thiệp', o.id]];
  if (o.tenGoi) bang.push(['Gói', o.tenGoi]);
  if (o.thanhToan) { bang.push(['Mã đơn', o.thanhToan.maDon]); bang.push(['Số tiền đã nhận', tienVN(o.thanhToan.soTien)]); }
  bang.push(['Lưu trữ thiệp đến', han || 'Không giới hạn']);
  return mauEmail({
    tieuDe: o.taoMoi ? 'Thiệp cưới đã được tạo' : (o.thanhToan ? 'Đã nhận thanh toán, thiệp đã được kích hoạt' : 'Thiệp đã được kích hoạt'),
    moDau: ['Chào anh chị,', o.taoMoi ? tenCuaHang() + ' xin gửi thông tin thiệp cưới của ' + o.ten + '.'
      : tenCuaHang() + ' xác nhận thiệp cưới của ' + o.ten + ' đã được kích hoạt' + (o.tenGoi ? ' gói ' + o.tenGoi : '') + '. Dải "Bản xem thử" đã được gỡ, link mời theo tên khách dùng được ngay.'],
    bang: bang,
    nut: [['Mở trang sửa thiệp', l.sua, true], ['Trang quản lý khách mời', l.ql], ['Xem thiệp', l.xem]],
    buoc: ['Mở Trang quản lý khách mời, nhập danh sách khách (mỗi dòng một khách), bấm Tạo link để có link mời theo tên từng người.',
      'Gửi link cho khách mời qua Zalo, Messenger hoặc tin nhắn.', 'Theo dõi khách xác nhận tham dự và lời chúc tại Trang quản lý khách mời hoặc Google Sheet riêng đã chia sẻ vào Gmail này.',
      'Anh chị có thể tiếp tục sửa thiệp' + (han ? ' đến hết ngày ' + han : '') + '; khách mời mở lại link sẽ thấy nội dung mới.'],
    luuY: ['Link thiệp gửi khách mời: ' + l.xem, 'Giữ riêng link sửa thiệp và trang quản lý; ai có link đều sửa được thiệp.']
  });
}
function emailDungThu(den, t) { return guiEmail(den, 'Thiệp cưới dùng thử của ' + t.ten + ' đã sẵn sàng', noiDungEmailDungThu(t)); }
function emailKichHoat(den, o) {
  var td = o.taoMoi ? 'Thông tin thiệp cưới của ' + o.ten : 'Xác nhận kích hoạt' + (o.tenGoi ? ' gói ' + o.tenGoi : '') + ' – thiệp cưới ' + o.ten;
  return guiEmail(den, td, noiDungEmailKichHoat(o));
}
function guiEmailMau() { // menu: gửi 2 email mẫu về Gmail chủ cửa hàng để xem thử (lần đầu Google hỏi quyền gửi email)
  // gọi thẳng, không bắt lỗi: chưa có quyền thì Google hiện hộp cấp quyền thay vì lỗi bị nuốt
  var conLai = MailApp.getRemainingDailyQuota();
  if (conLai < 2) { SpreadsheetApp.getUi().alert('Đã hết hạn mức gửi email hôm nay của Gmail (còn ' + conLai + '). Thử lại vào ngày mai.'); return; }
  var den = Session.getEffectiveUser().getEmail(), han = new Date(); han.setDate(han.getDate() + 7);
  var a = emailDungThu(den, { id: 'minh-khang-ngoc-han-1234', khoa: 'MAUTHU', ten: 'Minh Khang & Ngọc Hân', hanThu: han });
  var luu = new Date(); luu.setMonth(luu.getMonth() + 12);
  var b = emailKichHoat(den, { id: 'minh-khang-ngoc-han-1234', khoa: 'MAUTHU', ten: 'Minh Khang & Ngọc Hân', tenGoi: 'Nâng Cao', han: luu, thanhToan: { maDon: 'TCVMAU123', soTien: 349000 } });
  SpreadsheetApp.getUi().alert(a && b ? 'Đã gửi 2 email mẫu tới ' + den + '. Còn ' + MailApp.getRemainingDailyQuota() + ' email trong hạn mức hôm nay.' : 'Chưa gửi được email: ' + LOI_EMAIL);
}

/* ---------- thanh toán online: VietQR + SePay (báo có tự động) ---------- */
function cauHinhTT() {
  var pr = PropertiesService.getScriptProperties(), gia = GIA_GOI;
  try { var g = JSON.parse(pr.getProperty('GIA_GOI') || 'null'); if (g && typeof g === 'object') gia = g; } catch (e) {}
  return { token: pr.getProperty('SEPAY_TOKEN') || '', bank: pr.getProperty('TT_BANK') || '', stk: pr.getProperty('TT_STK') || '',
    chu: pr.getProperty('TT_CHU') || '', khoa: pr.getProperty('TT_KHOA_WEBHOOK') || '', gia: gia };
}
function batTT(c) { c = c || cauHinhTT(); return !!(c.token && c.bank && c.stk); }
function caiThanhToan() { // menu: ngân hàng, số tài khoản, chủ tài khoản, khoá API SePay; kiểm tra khoá, tạo khoá webhook, hiện link webhook
  var ui = SpreadsheetApp.getUi(), pr = PropertiesService.getScriptProperties();
  var hoi = function (t, nd) { var x = ui.prompt('Cài thanh toán online (' + t + ')', nd, ui.ButtonSet.OK_CANCEL); return x.getSelectedButton() === ui.Button.OK ? String(x.getResponseText() || '').trim() : null; };
  var bank = hoi('1/4', 'Mã ngân hàng nhận tiền theo VietQR, ví dụ: VCB, MB, TCB, ACB, VPB, BIDV, ICB (VietinBank), TPB.\nĐể trống rồi bấm OK để tắt thanh toán online.'); if (bank === null) return;
  if (!bank) { ['SEPAY_TOKEN', 'TT_BANK', 'TT_STK', 'TT_CHU'].forEach(function (k) { pr.deleteProperty(k); }); ui.alert('Đã tắt thanh toán online.'); return; }
  if (!/^[A-Za-z0-9]{2,12}$/.test(bank)) { ui.alert('Mã ngân hàng không hợp lệ.'); return; }
  var stk = hoi('2/4', 'Số tài khoản nhận tiền (đã liên kết với SePay).'); if (stk === null) return;
  if (!/^[0-9]{6,20}$/.test(stk)) { ui.alert('Số tài khoản chỉ gồm chữ số (6–20 số).'); return; }
  var chu = hoi('3/4', 'Tên chủ tài khoản, viết hoa không dấu (ví dụ: NGUYEN VAN A).'); if (chu === null) return;
  var tk = hoi('4/4', 'Khoá API SePay (my.sepay.vn → Cấu hình công ty → API Access → Thêm API).'); if (tk === null) return;
  var kt = goiSePay(tk, '/transactions/list?limit=1');
  if (!kt.ok) { ui.alert('Khoá API SePay không dùng được: ' + kt.loi); return; }
  pr.setProperty('TT_BANK', bank.toUpperCase()); pr.setProperty('TT_STK', stk); pr.setProperty('TT_CHU', cat(khongDauHoa(chu), 50)); pr.setProperty('SEPAY_TOKEN', tk);
  if (!pr.getProperty('TT_KHOA_WEBHOOK')) pr.setProperty('TT_KHOA_WEBHOOK', maNgauNhien(24));
  var url = linkWebhookSePay();
  var html = HtmlService.createHtmlOutput('<div style="font:14px sans-serif"><p><b>Đã bật thanh toán online.</b></p>' +
    '<p>Bước cuối: vào my.sepay.vn → Tích hợp WebHooks → Thêm webhook, sự kiện "Có tiền vào", dán link dưới đây vào ô "Gọi đến URL", kiểu chứng thực "Không chứng thực":</p>' +
    '<textarea style="width:100%;height:90px" onclick="this.select()">' + url + '</textarea>' +
    '<p style="color:#666">Không có webhook thì trang thanh toán vẫn tự kiểm tra mỗi vài giây, chỉ chậm hơn một chút.</p></div>').setWidth(520).setHeight(300);
  ui.showModalDialog(html, 'Thanh toán online');
}
/* Link máy chủ đang chạy (deployment chính, giống apiUrl trong du-lieu/cau-hinh.json). Không dùng ScriptApp.getService().getUrl():
   chạy từ menu Google Sheet nó trả về mã máy chủ khác, link /exec đó báo 404 nên SePay không gọi được webhook.
   Đổi deployment thì sửa hằng số này, hoặc đặt thuộc tính URL_MAY_CHU trong Project Settings → Script properties. */
var URL_MAY_CHU_MAC_DINH = 'https://script.google.com/macros/s/AKfycbxvSLl0nnDswb0zh5WKlrK55GjMLg5VoX3skb--Hxwf4GgboyVB7SAk611WhJ4mQyVBow/exec';
var MAU_URL_MAY_CHU = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
function urlMayChu() {
  var u = String(PropertiesService.getScriptProperties().getProperty('URL_MAY_CHU') || '').trim();
  return MAU_URL_MAY_CHU.test(u) ? u : URL_MAY_CHU_MAC_DINH;
}
function linkWebhookSePay() {
  var k = PropertiesService.getScriptProperties().getProperty('TT_KHOA_WEBHOOK');
  return k ? urlMayChu() + '?nguon=sepay&k=' + k : '';
}
function xemLinkWebhook() { // menu: hiện lại link webhook SePay đúng, không phải nhập lại thông tin thanh toán
  var ui = SpreadsheetApp.getUi(), url = linkWebhookSePay();
  if (!url) { ui.alert('Chưa cài thanh toán online. Chọn menu "Cài thanh toán online (SePay)" trước.'); return; }
  var html = HtmlService.createHtmlOutput('<div style="font:14px sans-serif"><p>Link webhook SePay (my.sepay.vn → Tích hợp WebHooks → sửa webhook → ô "Gọi đến URL"):</p>' +
    '<textarea style="width:100%;height:90px" onclick="this.select()">' + url + '</textarea></div>').setWidth(520).setHeight(240);
  ui.showModalDialog(html, 'Link webhook SePay');
}
function khongDauHoa(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim(); }
function goiSePay(tk, duong) {
  try {
    var r = UrlFetchApp.fetch('https://my.sepay.vn/userapi' + duong, { headers: { Authorization: 'Bearer ' + tk }, muteHttpExceptions: true });
    var j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    if (r.getResponseCode() !== 200) return { ok: false, loi: (j.messages && j.messages.error) || j.error || ('mã ' + r.getResponseCode()) };
    return { ok: true, j: j };
  } catch (e) { return { ok: false, loi: String(e) }; }
}
function tienVN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
function dongDon(ma) {
  var sh = trang(TAB.TT), v = sh.getDataRange().getValues();
  for (var i = v.length - 1; i >= 1; i--) if (String(v[i][1]) === ma) return { dong: i + 1, v: v[i] };
  return null;
}
function thongTinDon(d) {
  var c = cauHinhTT(), v = d.v, noiDung = String(v[1]);
  var het = docNgayGio(v[0]) + GIO_GIU_DON * 3600e3;
  return { hetHanMs: het, maDon: noiDung, goi: String(v[3]), tenGoi: GOI[v[3]] || '', soTien: Number(v[4]), trangThai: String(v[5]), nganHang: c.bank, stk: c.stk, chuTk: c.chu, noiDung: noiDung,
    qr: 'https://img.vietqr.io/image/' + encodeURIComponent(c.bank) + '-' + encodeURIComponent(c.stk) + '-compact2.png?amount=' + Number(v[4]) +
      '&addInfo=' + encodeURIComponent(noiDung) + '&accountName=' + encodeURIComponent(c.chu) };
}
/* khách chọn gói trong trang sửa thiệp: tạo đơn (dùng lại đơn đang chờ của cùng thiệp, cùng gói) */
function taoDonTT(d, id) {
  var dong = dungKhoa(id, d.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var c = cauHinhTT(); if (!batTT(c)) return { ok: false, loi: 'Cửa hàng chưa bật thanh toán online.' };
  if (dong.goi !== 'thu') return { ok: false, loi: 'Thiệp đã được kích hoạt.' };
  var goi = String(d.goi || ''); if (!GOI.hasOwnProperty(goi) || !(Number(c.gia[goi]) > 0)) return { ok: false, loi: 'Gói không hợp lệ.' };
  var sh = trang(TAB.TT), v = sh.getDataRange().getValues(), moc = Date.now() - GIO_GIU_DON * 3600e3;
  for (var i = v.length - 1; i >= 1; i--) {
    if (String(v[i][2]) === id && String(v[i][3]) === goi && String(v[i][5]) === 'cho' && docNgayGio(v[i][0]) > moc && Number(v[i][4]) === Number(c.gia[goi]))
      return Object.assign({ ok: true }, thongTinDon({ dong: i + 1, v: v[i] }));
  }
  var ma, lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var co = {}; v.forEach(function (x) { co[String(x[1])] = 1; });
    do { ma = 'TCV' + maNgauNhien(6).toUpperCase().replace(/[^A-Z0-9]/g, 'X'); } while (co[ma]);
    datTieuDe(TAB.TT);
    sh.appendRow([new Date(), ma, id, goi, Number(c.gia[goi]), 'cho', '', '', '', dong.gmailChu || '', '', '']);
  } finally { lock.releaseLock(); }
  return Object.assign({ ok: true }, thongTinDon(dongDon(ma)));
}
function docNgayGio(v) { return Object.prototype.toString.call(v) === '[object Date]' ? v.getTime() : 0; }
/* trang khách hỏi trạng thái đơn (cần mã sửa); chưa trả thì hỏi SePay tối đa mỗi 15 giây một lần */
function trangThaiDonTT(p) {
  var id = cat(p.id, 60), dong = dungKhoa(id, p.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var d = dongDon(String(p.ma || '').toUpperCase());
  if (!d || String(d.v[2]) !== id) return { ok: false, loi: 'Không tìm thấy đơn.' };
  if (String(d.v[5]) === 'cho') {
    var bo = CacheService.getScriptCache(), k = 'tt-hoi-' + d.v[1];
    if (!bo.get(k)) { bo.put(k, '1', 15); doiSoatSePay(); d = dongDon(String(d.v[1])); }
    if (String(d.v[5]) === 'cho' && docNgayGio(d.v[0]) < Date.now() - GIO_GIU_DON * 3600e3) { trang(TAB.TT).getRange(d.dong, 6).setValue('het-han'); d = dongDon(String(d.v[1])); }
  }
  var kq = thongTinDon(d); kq.ok = true;
  if (kq.trangThai === 'da-tra') { var tt = thongTinGoi(timDong(id)); kq.tenGoiThiep = tt.tenGoi; kq.goiThiep = tt.goi; }
  return kq;
}
/* lấy giao dịch tiền vào gần đây từ SePay và xử lý những giao dịch có mã đơn */
function doiSoatSePay() {
  var c = cauHinhTT(); if (!batTT(c)) return 0;
  var kq = goiSePay(c.token, '/transactions/list?limit=40&account_number=' + encodeURIComponent(c.stk));
  if (!kq.ok) return 0;
  var n = 0;
  (kq.j.transactions || []).forEach(function (g) { if (Number(g.amount_in) > 0 && xuLyGiaoDich({ id: String(g.id), tien: Number(g.amount_in), noiDung: String(g.transaction_content || '') })) n++; });
  return n;
}
/* webhook SePay: chỉ dùng mã giao dịch trong thông báo, hỏi lại SePay để lấy số tiền, nội dung thật */
function nhanWebhookSePay(e, d) {
  var c = cauHinhTT();
  if (!c.khoa || String((e.parameter || {}).k || '') !== c.khoa) return { success: false };
  if (String(d.transferType || '') !== 'in' || !d.id) return { success: true };
  var kq = goiSePay(c.token, '/transactions/details/' + encodeURIComponent(String(d.id)));
  var g = kq.ok && kq.j.transaction;
  if (!g || String(g.account_number || c.stk) !== c.stk) return { success: true };
  var khop = xuLyGiaoDich({ id: String(g.id), tien: Number(g.amount_in), noiDung: String(g.transaction_content || '') });
  if (!khop && Number(g.amount_in) > 0) guiTelegram('Có tiền vào nhưng không khớp đơn nào\nSố tiền: ' + tienVN(Number(g.amount_in)) + '\nNội dung: ' + cat(g.transaction_content, 200));
  return { success: true };
}
/* một giao dịch tiền vào: tìm mã đơn trong nội dung, đủ tiền thì cấp mã gói và kích hoạt thiệp; trả true nếu khớp đơn */
function xuLyGiaoDich(g) {
  var m = String(g.noiDung).toUpperCase().replace(/\s+/g, '').match(/TCV[A-Z0-9]{6}/); if (!m) return false;
  var d, viec = '', lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = trang(TAB.TT), v = sh.getDataRange().getValues();
    for (var i = 1; i < v.length; i++) if (String(v[i][7]) === g.id) return true; // giao dịch đã xử lý
    d = dongDon(m[0]); if (!d) return false;
    if (String(d.v[5]) === 'da-tra' || String(d.v[5]) === 'dang-kich-hoat') return true;
    if (g.tien < Number(d.v[4])) {
      sh.getRange(d.dong, 6, 1, 4).setValues([['thieu', new Date(), g.id, g.tien]]); viec = 'thieu';
    } else { sh.getRange(d.dong, 6, 1, 4).setValues([['dang-kich-hoat', new Date(), g.id, g.tien]]); viec = 'kich-hoat'; }
  } finally { lock.releaseLock(); }
  var id = String(d.v[2]), goi = String(d.v[3]);
  if (viec === 'thieu') {
    guiTelegram('Khách chuyển thiếu tiền\nĐơn: ' + d.v[1] + ' (gói ' + GOI[goi] + ')\nCần: ' + tienVN(Number(d.v[4])) + ', đã nhận: ' + tienVN(g.tien) + '\nThiệp: ' + id + '\nVui lòng liên hệ khách để xử lý.');
    return true;
  }
  var dong = timDong(id), gmail = (dong && dong.gmailChu) || String(d.v[9] || '');
  var cm = capMa({ goi: goi, soThang: THANG_GOI[goi], gmail: gmail, ghiChu: 'Thanh toán online ' + d.v[1] + ' (' + tienVN(g.tien) + ')' });
  var kh = cm.ok ? kichHoatNoiBo(id, cm.ma, 'thanh toán online ' + d.v[1] + ', ' + tienVN(g.tien), { maDon: String(d.v[1]), soTien: g.tien }) : cm;
  var sh2 = trang(TAB.TT);
  if (kh.ok) sh2.getRange(d.dong, 6).setValue('da-tra');
  else sh2.getRange(d.dong, 6).setValue('da-tra-chua-kich-hoat');
  sh2.getRange(d.dong, 11, 1, 2).setValues([[cm.ma || '', kh.ok ? '' : chongCongThuc(cat(kh.loi, 200))]]);
  if (!kh.ok) guiTelegram('Đã nhận ' + tienVN(g.tien) + ' cho đơn ' + d.v[1] + ' nhưng chưa kích hoạt được: ' + kh.loi + '\nMã đã cấp: ' + (cm.ma || 'chưa có') + '\nThiệp: ' + id);
  return true;
}
/* quản trị gia hạn dùng thử cho một thiệp (khách xin thêm thời gian) */
/* ---------- thiệp dùng thử hết hạn: tắt chia sẻ ảnh, nhạc trên Drive ----------
   Không ai còn tải được ảnh, kể cả bản thiệp bị chép ra trang khác. Kích hoạt gói hoặc gia hạn dùng thử thì mở chia sẻ lại.
   Chạy khi quản trị mở trang quản trị (mỗi lần tối đa TOI_DA_DON_THU thiệp) và từ menu Google Sheet. Đánh dấu ở Script Properties "TK_<mã thiệp>". */
var TOI_DA_DON_THU = 15;
function doiChiaSeThu(id, mo) {
  var it = DriveApp.getFoldersByName(THU_MUC_GOC); if (!it.hasNext()) return 0;
  var tm = it.next().getFoldersByName(id); if (!tm.hasNext()) return 0;
  var fs = tm.next().getFiles(), so = 0;
  while (fs.hasNext()) {
    var f = fs.next();
    if (mo) f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    else f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    so++;
  }
  return so;
}
function moLaiChiaSeThu(id) { // kích hoạt gói, gia hạn: mở lại nếu đã tắt
  var pr = PropertiesService.getScriptProperties();
  if (!pr.getProperty('TK_' + id)) return;
  try { doiChiaSeThu(id, true); pr.deleteProperty('TK_' + id); } catch (e) {}
}
function donThuHetHan(toiDa) {
  var sh = trang(TAB.QL), n = sh.getLastRow(); if (n < 2) return { so: 0, con: 0 };
  var ids = sh.getRange(1, 1, n, 1).getValues(), g = sh.getRange(1, C_GOI, n, 1).getValues(), h = sh.getRange(1, C_HAN_THU, n, 1).getValues();
  var pr = PropertiesService.getScriptProperties(), daDanh = pr.getKeys().filter(function (k) { return k.indexOf('TK_') === 0; }), so = 0, con = 0, bd = Date.now();
  for (var i = 1; i < n; i++) {
    var id = String(ids[i][0] || '').trim();
    if (!id || daDanh.indexOf('TK_' + id) >= 0 || !hetHanThu({ goi: String(g[i][0] || '').trim(), hanThu: h[i][0] })) continue;
    if (so >= toiDa || Date.now() - bd > 20000) { con++; continue; }
    try { doiChiaSeThu(id, false); pr.setProperty('TK_' + id, ngayIso(new Date())); so++; } catch (e) { con++; }
  }
  return { so: so, con: con };
}
function donThuHetHanMenu() {
  var ui = SpreadsheetApp.getUi(), tong = 0, kq;
  do { kq = donThuHetHan(50); tong += kq.so; } while (kq.con && kq.so);
  ui.alert('Đã tắt chia sẻ ảnh, nhạc của ' + tong + ' thiệp dùng thử hết hạn.' + (kq.con ? ' Còn ' + kq.con + ' thiệp chưa xử lý xong, vui lòng chạy lại.' : ''));
}
function giaHanThu(id, soNgay) {
  var dong = timDong(id);
  if (!dong) return { ok: false, loi: 'Không tìm thấy thiệp.' };
  if (dong.goi !== 'thu') return { ok: false, loi: 'Thiệp không ở bản dùng thử.' };
  if (!(soNgay >= 1 && soNgay <= 60)) return { ok: false, loi: 'Số ngày gia hạn từ 1 đến 60.' };
  var tu = docNgay(dong.hanThu), nay = new Date(); if (!tu || tu < nay) tu = nay;
  var han = new Date(tu); han.setDate(han.getDate() + soNgay); han.setHours(23, 59, 59, 0);
  trang(TAB.QL).getRange(dong.dong, C_HAN_THU).setValue(han).setNumberFormat('dd/mm/yyyy');
  moLaiChiaSeThu(id);
  return { ok: true, hanThu: ngayIso(han) };
}
/* đánh giá, góp ý, lý do chưa mua: chỉ nhận từ trang sửa thiệp (cần mã sửa), tối đa 10 lần mỗi giờ cho một thiệp */
var LOAI_DANH_GIA = { 'danh-gia': 'Đánh giá', 'gop-y': 'Góp ý', 'ly-do': 'Lý do chưa mua' };
function nhanDanhGia(d, id) {
  var dong = dungKhoa(id, d.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var loai = String(d.kieu || ''); if (!LOAI_DANH_GIA.hasOwnProperty(loai)) return { ok: false, loi: 'Yêu cầu không hợp lệ.' };
  var sao = parseInt(d.sao, 10) || 0; if (sao < 0 || sao > 5) sao = 0;
  var ds = function (x) { return (Array.isArray(x) ? x : []).slice(0, 10).map(function (s) { return cat(s, 40); }).filter(Boolean).join(', '); };
  var thich = ds(d.thich), canCai = ds(d.canCai), noiDung = cat(d.noiDung, 1000);
  if (!sao && !thich && !canCai && !noiDung) return { ok: false, loi: 'Vui lòng chọn số sao hoặc nhập nội dung.' };
  var bo = CacheService.getScriptCache(), k = 'dg-' + id, so = parseInt(bo.get(k) || '0', 10);
  if (so >= 10) return { ok: false, loi: 'Đã gửi quá nhiều lần trong giờ này. Vui lòng thử lại sau.' };
  var mk = maCuaThiep(id), gmail = dong.gmailChu || (mk ? mk.gmail : '');
  trang(TAB.DG).appendRow([new Date(), id, gmail, LOAI_DANH_GIA[loai], sao || '', chongCongThuc(thich), chongCongThuc(canCai), chongCongThuc(noiDung), thongTinGoi(dong).tenGoi]);
  bo.put(k, String(so + 1), 3600);
  return { ok: true };
}

/* ---------- tiện ích ---------- */
function trang(ten) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(ten);
  if (!sh) { sh = ss.insertSheet(ten); sh.appendRow(COT[ten]); sh.setFrozenRows(1); }
  return sh;
}
function traVe(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function cat(s, n) { s = String(s == null ? '' : s).trim(); return s.length > n ? s.slice(0, n) : s; }
function laEmail(s) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(s || '')); }
function chongCongThuc(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; } // tránh chèn công thức vào Sheets
function khongDau(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'thiep';
}
function maNgauNhien(n) {
  var k = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random());
  for (var i = 0; i < n; i++) s += k.charAt((b[i] + 256) % k.length);
  return s;
}
function dsThiep() { // chỉ đọc cột id, khoa (không đọc cột nội dung thiệp)
  var sh = trang(TAB.QL), n = sh.getLastRow(), v = n ? sh.getRange(1, 1, n, 2).getValues() : [], m = {};
  for (var i = 1; i < v.length; i++) if (v[i][0]) m[String(v[i][0]).trim()] = String(v[i][1]);
  return m;
}
function timDong(id) { // chỉ đọc cột id, khoa, sheet, goi, gmail_chu, han_thu (không đọc cột nội dung thiệp)
  var sh = trang(TAB.QL), n = sh.getLastRow(); if (n < 2) return null;
  var v = sh.getRange(1, 1, n, 2).getValues(), g = sh.getRange(1, C_SHEET, n, 4).getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]).trim() === id)
    return { dong: i + 1, khoa: String(v[i][1]), sheet: String(g[i][0] || '').trim(), goi: String(g[i][1] || '').trim(),
      gmailChu: String(g[i][2] || '').trim().toLowerCase(), hanThu: g[i][3] };
  return null;
}
function dungKhoa(id, khoa) { var d = timDong(id); return d && khoa && d.khoa === String(khoa) ? d : null; }
function thuMucGoc() {
  var it = DriveApp.getFoldersByName(THU_MUC_GOC);
  return it.hasNext() ? it.next() : DriveApp.createFolder(THU_MUC_GOC);
}
function thuMucThiep(id) {
  var goc = thuMucGoc(), it = goc.getFoldersByName(id);
  return it.hasNext() ? it.next() : goc.createFolder(id);
}

/* ---------- nhận dữ liệu ---------- */
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if ((e.parameter || {}).nguon === 'sepay') return traVe(nhanWebhookSePay(e, d));
    var id = cat(d.id, 60);
    if (d.loai === 'taoThiep') return traVe(khachTaoThiep(d));
    if (d.loai === 'quanTri') return traVe(xuLyQuanTri(d));
    if (d.loai === 'luuThiep' || d.loai === 'taiFile') return traVe(xuLyThiep(d, id));
    if (d.loai === 'dsChiaSe') return traVe(dsChiaSe(d));
    if (d.loai === 'lienHe') return traVe(nhanLienHe(d));
    if (d.loai === 'dangNhapGoogle') return traVe(dangNhapGoogle(d));
    if (d.loai === 'dungThu') return traVe(taoThiepDungThu(d));
    if (d.loai === 'kichHoat') return traVe(kichHoatGoi(d, id));
    if (d.loai === 'danhGia') return traVe(nhanDanhGia(d, id));
    if (d.loai === 'taoDonTT') return traVe(taoDonTT(d, id));
    var dong = timDong(id);
    if (!dong) return traVe({ ok: false, loi: 'Thiệp không tồn tại.' });
    var khoaT = loiXemThiep(id, dong); if (khoaT) return traVe({ ok: false, loi: khoaT });
    var tnK = tinhNangCuaGoi(dong.goi);
    if (d.loai === 'rsvp' && !tnK.rsvp) return traVe({ ok: false, loi: 'Thiệp không nhận xác nhận tham dự.' });
    if (d.loai === 'luubut' && !tnK.luuBut) return traVe({ ok: false, loi: 'Thiệp không nhận lời chúc.' });
    // không dùng khoá chung: mỗi lượt chỉ thêm một dòng (appendRow là thao tác nguyên tử) vào Sheet riêng của thiệp
    {
      var bay = new Date();
      if (d.loai === 'rsvp') {
        var ten = cat(d.ten, 80); if (!ten) return traVe({ ok: false, loi: 'Thiếu họ tên.' });
        ghiXacNhan(id, dong, [bay, chongCongThuc(ten), chongCongThuc(cat(d.sdt, 15)), d.thamDu === 'khong' ? 'Không' : 'Có',
          Math.max(0, Math.min(20, parseInt(d.soNguoi, 10) || 0)), cat(d.ben, 20), chongCongThuc(cat(d.loiNhan, 300)), chongCongThuc(cat(d.khach, 80))]);
      } else if (d.loai === 'luubut') {
        var t = cat(d.ten, 80), lc = cat(d.loiChuc, 500);
        if (!t || !lc) return traVe({ ok: false, loi: 'Thiếu nội dung.' });
        ghiLoiChuc(id, dong, [bay, chongCongThuc(t), chongCongThuc(lc)]);
      } else return traVe({ ok: false, loi: 'Yêu cầu không hợp lệ.' });
    }
    return traVe({ ok: true });
  } catch (err) { return traVe({ ok: false, loi: String(err) }); }
}

// Lời nhắn từ mục Liên hệ của trang bán hàng: mỗi lời nhắn một dòng (appendRow là thao tác nguyên tử)
function nhanLienHe(d) {
  if (d.website) return { ok: true }; // ô bẫy ẩn, chỉ máy tự điền: bỏ qua, không lưu
  var ten = cat(d.ten, 80), lienLac = cat(d.lienLac, 100), chuDe = cat(d.chuDe, 40), loiNhan = cat(d.loiNhan, 1000);
  if (ten.length < 2 || !lienLac || !chuDe || loiNhan.length < 10) return { ok: false, loi: 'Thiếu thông tin.' };
  trang(TAB.LH).appendRow([new Date(), chongCongThuc(ten), chongCongThuc(lienLac), chongCongThuc(chuDe), chongCongThuc(loiNhan), false]);
  guiTelegram((/^Đặt thiệp/.test(chuDe) ? 'Yêu cầu đặt thiệp mới' : 'Lời nhắn liên hệ mới') + '\nHọ tên: ' + ten + '\nLiên lạc: ' + lienLac +
    '\nChủ đề: ' + chuDe + '\n\n' + loiNhan);
  return { ok: true };
}

function gioiHanThu(du) { // bỏ ảnh vượt giới hạn của bản dùng thử
  if (du.anh && Array.isArray(du.anh.album)) du.anh.album = du.anh.album.slice(0, TOI_DA_ANH_THU);
  var n = 0;
  (Array.isArray(du.chuyenTinhYeu) ? du.chuyenTinhYeu : []).forEach(function (c) { if (c && c.anh && ++n > TOI_DA_ANH_THU) delete c.anh; });
}
function xuLyThiep(d, id) {
  var dong = dungKhoa(id, d.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var khoaT = loiKhoaThiep(id); if (khoaT) return { ok: false, loi: khoaT };
  if (d.loai === 'luuThiep') {
    if (dong.goi === 'thu') gioiHanThu(d.duLieu || {});
    var mauMoi = (d.duLieu || {}).mau;
    if (mauDangAn(mauMoi)) {
      var cu = {}; try { cu = JSON.parse(trang(TAB.QL).getRange(dong.dong, C_DU_LIEU).getValue() || '{}'); } catch (e) {}
      if (cu.mau !== mauMoi) return { ok: false, loi: LOI_MAU_AN };
    }
    var json = JSON.stringify(d.duLieu || {});
    if (json.length > TOI_DA_DU_LIEU) return { ok: false, loi: 'Nội dung thiệp quá dài.' };
    // không dùng khoá chung: mỗi thiệp chỉ ghi vào dòng của chính nó trong QuanLy
    var sh = trang(TAB.QL), du = d.duLieu || {};
    var ten = du.chuRe && du.coDau ? chongCongThuc(cat((du.chuRe.ten || '') + ' & ' + (du.coDau.ten || ''), 90)) : sh.getRange(dong.dong, 3).getValue();
    sh.getRange(dong.dong, 3, 1, 4).setValues([[ten, sh.getRange(dong.dong, 4).getValue(), json, new Date()]]);
    baoDungLaiChiaSe(id, du);
    return { ok: true };
  }
  // taiFile: ảnh, nhạc dạng base64
  if (dong.goi === 'thu') {
    var dem = 0, it = thuMucThiep(id).getFiles();
    while (it.hasNext() && dem < TOI_DA_FILE_THU) { it.next(); dem++; }
    if (dem >= TOI_DA_FILE_THU) return { ok: false, loi: 'Bản dùng thử đã tải lên quá nhiều file. Kích hoạt gói để tải thêm ảnh.' };
  }
  var kieu = String(d.kieu || ''), toiDa = KIEU_FILE[kieu];
  if (!toiDa) return { ok: false, loi: 'Chỉ nhận ảnh JPG/PNG/WEBP hoặc nhạc MP3/M4A.' };
  var b64 = String(d.base64 || '');
  if (!b64 || b64.length > toiDa * 1.37) return { ok: false, loi: 'File quá lớn.' };
  var ten = khongDau(cat(d.ten, 60)) + (kieu.indexOf('audio') === 0 ? (kieu === 'audio/mpeg' ? '.mp3' : '.m4a') : kieu === 'image/png' ? '.png' : kieu === 'image/webp' ? '.webp' : '.jpg');
  var f = thuMucThiep(id).createFile(Utilities.newBlob(Utilities.base64Decode(b64), kieu, ten));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var url = kieu.indexOf('image') === 0 ? 'https://lh3.googleusercontent.com/d/' + f.getId() : 'https://drive.google.com/uc?export=download&id=' + f.getId();
  return { ok: true, url: url };
}

/* ---------- trả dữ liệu ---------- */
function doGet(e) {
  var p = e.parameter || {}, id = cat(p.id, 60);
  try {
    if (p.action === 'thiep') { // công khai: nội dung thiệp để hiển thị (không gồm mã sửa)
      var dong = timDong(id);
      if (!dong) return traVe({ ok: false, loi: 'Không tìm thấy thiệp.' });
      var khoaX = loiXemThiep(id, dong); if (khoaX && !(p.khoa && p.khoa === dong.khoa && !loiKhoaThiep(id))) return traVe({ ok: false, loi: khoaX, khoa: true });
      var raw = trang(TAB.QL).getRange(dong.dong, C_DU_LIEU).getValue();
      var du = raw ? JSON.parse(raw) : null;
      if (!du) return traVe({ ok: false, loi: 'Thiệp chưa có nội dung.' });
      du.id = id; delete du.apiUrl;
      var tt = thongTinGoi(dong);
      if (!(p.khoa && p.khoa === dong.khoa)) apDungTinhNang(du, tt.tinhNang); // trang sửa thiệp (có mã sửa) nhận đủ nội dung
      return traVe({ ok: true, duLieu: du, thu: tt.thu, hanThu: tt.hanThu });
    }
    if (p.action === 'donTT') return traVe(trangThaiDonTT(p));
    if (p.action === 'cauHinhSP') { var chS = cauHinhSP(); return traVe({ ok: true, mauAn: chS.mauAn, tinhNang: chS.tinhNang, nhac: chS.nhac, dsTinhNang: TINH_NANG }); }
    if (p.action === 'cauHinhTT') { var c = cauHinhTT(); return traVe({ ok: true, bat: batTT(c), gia: c.gia, thang: THANG_GOI }); }
    if (p.action === 'kiemtra') { // trang tạo thiệp kiểm tra mã sửa
      var dk = dungKhoa(id, p.khoa);
      if (!dk) return traVe({ ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' });
      var khoaK = loiKhoaThiep(id);
      if (khoaK) return traVe({ ok: false, loi: khoaK });
      var kq = thongTinGoi(dk); kq.ok = true; kq.soNgayThu = SO_NGAY_THU; var chK = cauHinhSP(); kq.mauAn = chK.mauAn; kq.nhac = chK.nhac;
      return traVe(kq);
    }
    if (p.action === 'luubut') { // công khai: lời chúc đang hiện của một thiệp
      var dongLb = timDong(id);
      if (loiXemThiep(id, dongLb) || (dongLb && !tinhNangCuaGoi(dongLb.goi).luuBut)) return traVe({ ok: true, duLieu: [] });
      var out = [], ssR = sheetRieng(id);
      if (ssR) docRieng(ssR, RIENG.LB).forEach(function (x) { if (x[1] && hienLoiChuc(x[3])) out.push({ thoiGian: x[0], ten: x[1], loiChuc: x[2] }); });
      else {
        var v = trang(TAB.LB).getDataRange().getValues();
        for (var i = 1; i < v.length; i++) if (String(v[i][1]) === id && hienLoiChuc(v[i][4]))
          out.push({ thoiGian: v[i][0], ten: v[i][2], loiChuc: v[i][3] });
      }
      return traVe({ ok: true, duLieu: out.slice(-200) });
    }
    if (p.action === 'quanly') { // cần mã của thiệp
      var dq = dungKhoa(id, p.khoa);
      if (!dq) return traVe({ ok: false, loi: 'Sai mã thiệp hoặc mã quản lý.' });
      var ss = sheetRieng(id, dq);
      if (ss) {
        var rsvp = docRieng(ss, RIENG.RSVP).filter(function (x) { return x[1]; }).map(function (x) {
          return { thoi_gian: x[0], ten: x[1], sdt: x[2], tham_du: x[3], so_nguoi: x[4], ben: x[5], loi_nhan: x[6], khach_link: x[7] };
        });
        var lb = docRieng(ss, RIENG.LB).filter(function (x) { return x[1]; }).map(function (x) {
          return { thoi_gian: x[0], ten: x[1], loi_chuc: x[2], hien: hienLoiChuc(x[3]) };
        });
        return traVe({ ok: true, rsvp: rsvp, luuBut: lb, sheetUrl: ss.getUrl(), thu: dq.goi === 'thu' });
      }
      function loc(tab, cot) {
        var v = trang(tab).getDataRange().getValues(), r = [];
        for (var i = 1; i < v.length; i++) if (String(v[i][1]) === id) { var o = {}; cot.forEach(function (c, j) { o[c] = v[i][j]; }); r.push(o); }
        return r;
      }
      return traVe({ ok: true, rsvp: loc(TAB.RSVP, COT.RSVP), luuBut: loc(TAB.LB, COT.LuuBut), thu: dq.goi === 'thu' });
    }
    return traVe({ ok: true, thongTin: 'Máy chủ thiệp cưới đang hoạt động.' });
  } catch (err) { return traVe({ ok: false, loi: String(err) }); }
}

/* ---------- trang chia sẻ link riêng cho từng thiệp ----------
 * Zalo/Facebook không chạy JavaScript nên chỉ đọc được thẻ og: tĩnh. Bản dựng GitHub Pages (.github/workflows/deploy.yml)
 * gọi loai 'dsChiaSe' (kèm GITHUB_TOKEN của chính lần chạy để chứng minh là kho của cửa hàng) để lấy tiêu đề, mô tả, ảnh
 * của từng thiệp rồi sinh trang /t/<mã>/ có thẻ og: riêng. Lịch chạy định kỳ cập nhật thiệp mới; nếu đặt thêm GitHub token
 * (menu "Cài cập nhật ảnh chia sẻ link") thì mỗi khi tên/ảnh chia sẻ đổi, trang được dựng lại ngay (khoảng 1–2 phút). */
var GH_KHO_MAC_DINH = 'thiepcuoiviet/thiepcuoiviet.github.io';
function ghKho() { return PropertiesService.getScriptProperties().getProperty('GH_KHO') || GH_KHO_MAC_DINH; }
function ngayChinh(du) {
  var sk = Array.isArray(du.suKien) ? du.suKien : [], s = sk.filter(function (x) { return x && x.chinh; })[0] || sk[0];
  var m = s && /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s.thoiGian || ''));
  return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
}
function ogCuaThiep(du) {
  du = du || {};
  var cs = du.chiaSe || {}, re = cat((du.chuRe || {}).ten, 40), dau = cat((du.coDau || {}).ten, 40);
  if (!cs.tieuDe && !(re && dau)) return null;
  var ngay = ngayChinh(du), anh = String(cs.anh || (du.anh || {}).bia || '');
  if (anh && !/^https:\/\//.test(anh)) anh = ''; // chỉ nhận ảnh đã tải lên (link tuyệt đối)
  return {
    t: cat(cs.tieuDe || ('Thiệp mời cưới ' + re + ' & ' + dau), 120),
    m: cat(cs.moTa || ('Trân trọng kính mời quý khách tới dự lễ thành hôn của ' + re + ' & ' + dau + (ngay ? ' ngày ' + ngay : '') + '.'), 200),
    a: cat(anh, 300), mau: /^[a-z-]{2,20}$/.test(du.mau || '') ? du.mau : ''
  };
}
function bamNgan(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 16);
}
/* bản dựng GitHub Pages lấy danh sách thiệp để sinh trang chia sẻ; chỉ trả cho GITHUB_TOKEN của đúng kho cửa hàng */
function dsChiaSe(d) {
  var tk = String(d.ghToken || '');
  // chỉ chặn chuỗi rỗng/bất thường; việc xác thực thật do GitHub làm ở dưới (độ dài, dạng mã có thể đổi theo GitHub)
  if (tk.length < 20 || tk.length > 4000 || /[\s"']/.test(tk)) return { ok: false, loi: 'Thiếu mã xác thực.' };
  var r = UrlFetchApp.fetch('https://api.github.com/installation/repositories', { muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  var j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
  var kho = ghKho().toLowerCase();
  if (r.getResponseCode() !== 200 || !(j.repositories || []).some(function (x) { return String(x.full_name).toLowerCase() === kho; }))
    return { ok: false, loi: 'Mã xác thực không hợp lệ.' };
  var sh = trang(TAB.QL), n = sh.getLastRow(), ds = [];
  if (n < 2) return { ok: true, ds: ds };
  var ma = sh.getRange(2, 1, n - 1, 1).getValues(), nd = sh.getRange(2, C_DU_LIEU, n - 1, 1).getValues();
  for (var i = 0; i < ma.length; i++) {
    var id = String(ma[i][0] || '').trim();
    if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(id)) continue;
    var du = null; try { du = JSON.parse(nd[i][0] || 'null'); } catch (e) {}
    var og = ogCuaThiep(du);
    if (og) { og.id = id; ds.push(og); }
  }
  return { ok: true, ds: ds };
}
/* gọi lại bản dựng khi tên/ảnh chia sẻ của thiệp đổi (cần GitHub token có quyền Contents: Read and write với kho) */
function baoDungLaiChiaSe(id, du) {
  try {
    var pr = PropertiesService.getScriptProperties(), tk = pr.getProperty('GH_TOKEN');
    if (!tk) return;
    var og = du === null ? null : ogCuaThiep(du), khoa = 'OG_' + id, h = og ? bamNgan(JSON.stringify(og)) : '';
    if ((pr.getProperty(khoa) || '') === h) return;
    var r = UrlFetchApp.fetch('https://api.github.com/repos/' + ghKho() + '/dispatches', { method: 'post', muteHttpExceptions: true,
      contentType: 'application/json', payload: JSON.stringify({ event_type: 'chia-se' }),
      headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (r.getResponseCode() === 204) { if (h) pr.setProperty(khoa, h); else pr.deleteProperty(khoa); }
    else console.warn('Không gọi được bản dựng GitHub: ' + r.getResponseCode());
  } catch (e) { console.warn('Không gọi được bản dựng GitHub: ' + e); }
}
function caiChiaSeGithub() {
  var ui = SpreadsheetApp.getUi(), pr = PropertiesService.getScriptProperties();
  var r = ui.prompt('Cài cập nhật ảnh chia sẻ link',
    'Khi gửi link thiệp qua Zalo/Facebook, tên và ảnh hiện theo từng thiệp. Trang chia sẻ tự cập nhật định kỳ (khoảng 15 phút);\n' +
    'dán GitHub token để cập nhật ngay sau khi khách lưu thiệp (khoảng 1–2 phút).\n\n' +
    'Tạo token: github.com → Settings → Developer settings → Fine-grained tokens → Generate new token;\n' +
    'Repository access: chỉ kho ' + ghKho() + '; Permissions: Contents = Read and write.\n\n' +
    'Dán token (để trống rồi bấm OK để tắt):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var tk = String(r.getResponseText() || '').trim();
  if (!tk) { pr.deleteProperty('GH_TOKEN'); ui.alert('Đã tắt cập nhật ngay. Trang chia sẻ vẫn tự cập nhật định kỳ.'); return; }
  var kq = UrlFetchApp.fetch('https://api.github.com/repos/' + ghKho() + '/dispatches', { method: 'post', muteHttpExceptions: true,
    contentType: 'application/json', payload: JSON.stringify({ event_type: 'chia-se' }),
    headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  if (kq.getResponseCode() !== 204) { ui.alert('Token không dùng được với kho ' + ghKho() + ' (mã lỗi ' + kq.getResponseCode() + '). Kiểm tra lại quyền Contents: Read and write.'); return; }
  pr.setProperty('GH_TOKEN', tk);
  ui.alert('Đã lưu. Trang chia sẻ của mọi thiệp đang được dựng lại, khoảng 1–2 phút nữa có hiệu lực.');
}
