/**
 * Thiệp cưới online — máy chủ miễn phí (Google Apps Script + Google Sheets + Google Drive).
 * Cài một lần cho cả cửa hàng (xem HUONG-DAN.md, mục 4).
 *
 *  - Xác nhận tham dự, sổ lưu bút của khách mời.
 *  - Khách tự tạo thiệp online ở trang /tao-thiep/: nội dung thiệp lưu trong trang tính "QuanLy",
 *    ảnh và nhạc lưu trong thư mục Google Drive "Thiep cuoi online/<mã thiệp>" (chế độ ai có link đều xem được).
 *
 * Trang tính được tạo tự động:
 *   QuanLy : id | khoa | ten_thiep | ngay_tao | du_lieu | ngay_sua | sheet
 *            (khoa = mã sửa thiệp, cũng là mã xem danh sách xác nhận; du_lieu = nội dung thiệp dạng JSON;
 *             sheet = mã Google Sheet riêng của thiệp)
 *   MaKhach: ma | ghi_chu | gmail | ngay_cap | id_thiep | ngay_dung | chu_re | co_dau | han_dung | duoc_dung
 *            (mã kích hoạt cấp riêng cho từng khách; han_dung = ngày hết hạn của thiệp, duoc_dung = ô tích, bỏ tích là khoá
 *             cả mã lẫn thiệp; máy chủ đọc trực tiếp trang tính mỗi lần, sửa ô là có hiệu lực ngay;
 *            tên chú rể, cô dâu, Gmail ghi sẵn khi cấp mã thì khách chỉ cần nhập mã; khách điền thêm thì ghi ngược lại vào đây;
 *            điền sẵn id_thiep, ví dụ khang-han, để thiệp tạo bằng mã đó có đúng mã thiệp này)
 *   RSVP, LuuBut: chỉ dùng cho thiệp cũ chưa có Google Sheet riêng.
 *   LienHe : lời nhắn từ mục Liên hệ của trang bán hàng (tạo khi có lời nhắn đầu tiên; tích da_xu_ly khi đã trả lời).
 *
 * Mỗi thiệp có một Google Sheet riêng (thư mục Drive "Thiep cuoi online/<mã thiệp>"), gồm 2 trang tính
 * "Xác nhận tham dự" và "Lời chúc"; chia sẻ cho Gmail của cô dâu chú rể để họ tự xem, tự ẩn lời chúc.
 *
 * Bán thiệp: menu "Thiệp cưới" → "Cấp mã cho khách" (khách tự tạo thiệp ở /tao-thiep/ bằng mã đó, mỗi mã một thiệp)
 * hoặc "Tạo thiệp cho khách" (bạn tạo hộ). Mã cửa hàng dùng chung (Script Properties) vẫn dùng được nếu đã đặt.
 */

// ĐỊA CHỈ TRANG WEB CỦA BẠN (không có dấu / ở cuối) — dùng để tạo link gửi khách
var DIA_CHI_WEB = 'https://thiepcuoiviet.github.io';

var TAB = { QL: 'QuanLy', RSVP: 'RSVP', LB: 'LuuBut', MK: 'MaKhach', LH: 'LienHe' };
var COT = {
  QuanLy: ['id', 'khoa', 'ten_thiep', 'ngay_tao', 'du_lieu', 'ngay_sua', 'sheet'],
  MaKhach: ['ma', 'ghi_chu', 'gmail', 'ngay_cap', 'id_thiep', 'ngay_dung', 'chu_re', 'co_dau', 'han_dung', 'duoc_dung'],
  RSVP: ['thoi_gian', 'id', 'ten', 'sdt', 'tham_du', 'so_nguoi', 'ben', 'loi_nhan', 'khach_link'],
  LuuBut: ['thoi_gian', 'id', 'ten', 'loi_chuc', 'hien'],
  LienHe: ['thoi_gian', 'ho_ten', 'lien_lac', 'chu_de', 'loi_nhan', 'da_xu_ly']
};
var C_DU_LIEU = 5, C_NGAY_SUA = 6, C_SHEET = 7; // cột E, F, G của QuanLy (đánh số từ 1)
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
    .addItem('Đặt mật khẩu trang quản trị cửa hàng', 'datMatKhauQuanTri')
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

function taoThiep(chuRe, coDau, mau, maMuon, gmail) {
  var ds = dsThiep(), id = maMuon && !ds.hasOwnProperty(maMuon) ? maMuon : '';
  while (!id || ds.hasOwnProperty(id)) id = khongDau(chuRe + ' ' + coDau).slice(0, 40) + '-' + Math.floor(1000 + Math.random() * 9000);
  var khoa = maNgauNhien(10);
  var duLieu = { id: id, mau: /^[a-z-]{2,20}$/.test(mau || '') ? mau : 'song-hy', chuRe: { ten: chuRe }, coDau: { ten: coDau },
    suKien: [{ ten: 'Tiệc cưới', thoiGian: '', diaDiem: '', diaChi: '', chinh: true }], rsvp: { bat: true }, luuBut: { bat: true } };
  trang(TAB.QL).appendRow([id, khoa, chongCongThuc(chuRe + ' & ' + coDau), new Date(), JSON.stringify(duLieu), new Date(), '']);
  var loiChiaSe = '';
  try { var ss = taoSheetRieng(id, chuRe + ' & ' + coDau); if (gmail) loiChiaSe = chiaSeSheet(ss, gmail); }
  catch (e) { loiChiaSe = 'Chưa tạo được Google Sheet riêng: ' + e; }
  return { id: id, khoa: khoa, loiChiaSe: loiChiaSe };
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
  var kq = capMa({ chuRe: chuRe, coDau: coDau, gmail: gmail, ghiChu: ghiChu, soThang: soThang });
  if (!kq.ok) { ui.alert(kq.loi); return; }
  var html = HtmlService.createHtmlOutput('<div style="font:14px sans-serif"><p>Mã: <b>' + kq.ma + '</b></p>' +
    '<p>Sao chép tin nhắn dưới đây gửi cho khách qua Zalo:</p><textarea style="width:100%;height:130px" onclick="this.select()">' +
    kq.tin.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</textarea></div>').setWidth(480).setHeight(250);
  ui.showModalDialog(html, 'Mã tạo thiệp cho khách');
}
/* cấp mã dùng chung cho menu Sheet và trang quản trị: o = { chuRe, coDau, gmail, ghiChu, soThang, idThiep } */
function capMa(o) {
  var gmail = String(o.gmail || '').trim(), idThiep = String(o.idThiep || '').trim().toLowerCase();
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
    mkSh.appendRow([ma, chongCongThuc(cat(o.ghiChu, 120)), gmail, new Date(), idThiep, '', chongCongThuc(cat(o.chuRe, 40)), chongCongThuc(cat(o.coDau, 40)), han, true]);
    var dongMoi = mkSh.getLastRow();
    if (han) mkSh.getRange(dongMoi, 9).setNumberFormat('dd/mm/yyyy');
    mkSh.getRange(dongMoi, 10).insertCheckboxes().setValue(true);
  } finally { lock.releaseLock(); }
  var tin = 'Mã tạo thiệp của anh chị: ' + ma + '\nTạo thiệp tại: ' + DIA_CHI_WEB + '/tao-thiep/\n' +
    'Mỗi mã chỉ tạo được một thiệp. Sau khi tạo, anh chị lưu lại link sửa thiệp để sửa về sau.';
  return { ok: true, ma: ma, tin: tin, han: han };
}

/* ---------- trang quản trị cửa hàng (/admin/) ---------- */
function datMatKhauQuanTri() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Mật khẩu trang quản trị', 'Đặt mật khẩu để đăng nhập trang ' + DIA_CHI_WEB + '/admin/ (ít nhất 8 ký tự).\n' +
    'Để trống rồi bấm OK để tắt trang quản trị.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var mk = String(r.getResponseText() || ''), pr = PropertiesService.getScriptProperties();
  if (!mk) { pr.deleteProperty('MK_QUAN_TRI'); ui.alert('Đã tắt trang quản trị.'); return; }
  if (mk.length < 8) { ui.alert('Mật khẩu phải có ít nhất 8 ký tự.'); return; }
  var muoi = maNgauNhien(16);
  pr.setProperty('MK_QUAN_TRI', muoi + ':' + bam(muoi + mk));
  ui.alert('Đã đặt mật khẩu. Đăng nhập tại ' + DIA_CHI_WEB + '/admin/');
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
function ngayIso(v) { var d = docNgay(v); return d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd') : ''; }
function xuLyQuanTri(d) {
  var bo = CacheService.getScriptCache(), sai = parseInt(bo.get('sai-qt') || '0', 10);
  if (sai >= 10) return { ok: false, loi: 'Nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 30 phút.' };
  if (!PropertiesService.getScriptProperties().getProperty('MK_QUAN_TRI')) return { ok: false, loi: 'Chưa đặt mật khẩu quản trị. Mở Google Sheet → Thiệp cưới → Đặt mật khẩu trang quản trị cửa hàng.' };
  if (!dungMatKhau(d.matKhau)) { bo.put('sai-qt', String(sai + 1), 1800); Utilities.sleep(800); return { ok: false, loi: 'Sai mật khẩu.', saiMatKhau: true }; }
  var viec = String(d.viec || '');
  if (viec === 'dangNhap') return { ok: true };
  if (viec === 'ds') return dsQuanTri();
  if (viec === 'capMa') return capMa(d.duLieu || {});
  if (viec === 'suaMa') return suaMa(String(d.ma || '').trim().toUpperCase(), d.duLieu || {});
  if (viec === 'capLaiMa') return capLaiMa(String(d.ma || '').trim().toUpperCase());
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
      han: ngayIso(v[i][8]), duocDung: !(v[i][9] === false || /^(false|0|không|khong|no)$/i.test(String(v[i][9]).trim())), khoa: loiKhoa(mk) });
  }
  var ql = trang(TAB.QL), n = ql.getLastRow(), the = [];
  if (n >= 2) {
    var a = ql.getRange(2, 1, n - 1, 4).getValues(), b = ql.getRange(2, 6, n - 1, 2).getValues();
    for (var j = 0; j < a.length; j++) if (a[j][0]) the.push({ id: String(a[j][0]).trim(), khoa: String(a[j][1]), ten: String(a[j][2] || ''),
      ngayTao: gio(a[j][3]), ngaySua: gio(b[j][0]), sheetUrl: b[j][1] ? 'https://docs.google.com/spreadsheets/d/' + String(b[j][1]).trim() + '/edit' : '' });
  }
  return { ok: true, ma: ma.reverse(), thiep: the.reverse(), diaChiWeb: DIA_CHI_WEB };
}
/* cấp lại mã cho khách (mất mã, lộ mã): mã mới giữ tên, Gmail, ghi chú, hạn, mã thiệp đặt trước; mã cũ bị khoá */
function capLaiMa(ma) {
  var mk = dsMaKhach()[ma];
  if (!mk) return { ok: false, loi: 'Không tìm thấy mã.' };
  if (mk.id && dsThiep().hasOwnProperty(mk.id)) return { ok: false, loi: 'Mã này đã tạo thiệp ' + mk.id + '. Gửi lại link thiệp cho khách thay vì cấp mã mới.' };
  var sh = trang(TAB.MK), ghiChu = String(sh.getRange(mk.dong, 2).getValue() || '');
  var kq = capMa({ chuRe: mk.chuRe, coDau: mk.coDau, gmail: mk.gmail, ghiChu: ghiChu, idThiep: mk.id, hanGiu: mk.han, boQuaTrungDatTruoc: true });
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
    id: String(v[i][4] || '').trim(), chuRe: String(v[i][6] || '').trim(), coDau: String(v[i][7] || '').trim(), han: v[i][8], duocDung: v[i][9] };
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
function datTieuDeMaKhach() { // sheet tạo từ bản cũ chưa có các cột mới
  var sh = trang(TAB.MK), c = COT.MaKhach;
  if (sh.getRange(1, c.length).getValue() !== c[c.length - 1]) sh.getRange(1, 1, 1, c.length).setValues([c]);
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
    'Nên dùng mã dài, khó đoán và đổi định kỳ. Để trống rồi bấm OK để tắt việc khách tự tạo thiệp.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var ma = String(r.getResponseText() || '').trim(), pr = PropertiesService.getScriptProperties();
  if (!ma) { pr.deleteProperty('MA_CUA_HANG'); ui.alert('Đã tắt việc khách tự tạo thiệp.'); return; }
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
    var t = taoThiep(chuRe, coDau, cat(d.mau, 20), maDat, gmail);
    if (mk) { // ghi ngược lại vào MaKhach: Gmail, thiệp đã tạo, ngày dùng, tên chú rể, cô dâu
      datTieuDeMaKhach();
      var sh = trang(TAB.MK);
      sh.getRange(mk.dong, 3).setValue(gmail);
      sh.getRange(mk.dong, 5, 1, 4).setValues([[t.id, new Date(), chongCongThuc(chuRe), chongCongThuc(coDau)]]);
    }
  } finally { lock.releaseLock(); }
  bo.put('so-tao', String(soTao + 1), 3600);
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
  var xem = DIA_CHI_WEB + '/t/?id=' + encodeURIComponent(id);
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
function timDong(id) { // chỉ đọc cột id, khoa, sheet
  var sh = trang(TAB.QL), n = sh.getLastRow(); if (n < 2) return null;
  var v = sh.getRange(1, 1, n, 2).getValues(), g = sh.getRange(1, C_SHEET, n, 1).getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]).trim() === id)
    return { dong: i + 1, khoa: String(v[i][1]), sheet: String(g[i][0] || '').trim() };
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
    var id = cat(d.id, 60);
    if (d.loai === 'taoThiep') return traVe(khachTaoThiep(d));
    if (d.loai === 'quanTri') return traVe(xuLyQuanTri(d));
    if (d.loai === 'luuThiep' || d.loai === 'taiFile') return traVe(xuLyThiep(d, id));
    if (d.loai === 'lienHe') return traVe(nhanLienHe(d));
    var dong = timDong(id);
    if (!dong) return traVe({ ok: false, loi: 'Thiệp không tồn tại.' });
    var khoaT = loiKhoaThiep(id); if (khoaT) return traVe({ ok: false, loi: khoaT });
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
  return { ok: true };
}

function xuLyThiep(d, id) {
  var dong = dungKhoa(id, d.khoa);
  if (!dong) return { ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' };
  var khoaT = loiKhoaThiep(id); if (khoaT) return { ok: false, loi: khoaT };
  if (d.loai === 'luuThiep') {
    var json = JSON.stringify(d.duLieu || {});
    if (json.length > TOI_DA_DU_LIEU) return { ok: false, loi: 'Nội dung thiệp quá dài.' };
    // không dùng khoá chung: mỗi thiệp chỉ ghi vào dòng của chính nó trong QuanLy
    var sh = trang(TAB.QL), du = d.duLieu || {};
    var ten = du.chuRe && du.coDau ? chongCongThuc(cat((du.chuRe.ten || '') + ' & ' + (du.coDau.ten || ''), 90)) : sh.getRange(dong.dong, 3).getValue();
    sh.getRange(dong.dong, 3, 1, 4).setValues([[ten, sh.getRange(dong.dong, 4).getValue(), json, new Date()]]);
    return { ok: true };
  }
  // taiFile: ảnh, nhạc dạng base64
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
      var khoaX = loiKhoaThiep(id); if (khoaX) return traVe({ ok: false, loi: khoaX, khoa: true });
      var raw = trang(TAB.QL).getRange(dong.dong, C_DU_LIEU).getValue();
      var du = raw ? JSON.parse(raw) : null;
      if (!du) return traVe({ ok: false, loi: 'Thiệp chưa có nội dung.' });
      du.id = id; delete du.apiUrl;
      return traVe({ ok: true, duLieu: du });
    }
    if (p.action === 'kiemtra') { // trang tạo thiệp kiểm tra mã sửa
      if (!dungKhoa(id, p.khoa)) return traVe({ ok: false, loi: 'Sai mã thiệp hoặc mã sửa.' });
      var khoaK = loiKhoaThiep(id);
      return traVe(khoaK ? { ok: false, loi: khoaK } : { ok: true });
    }
    if (p.action === 'luubut') { // công khai: lời chúc đang hiện của một thiệp
      if (loiKhoaThiep(id)) return traVe({ ok: true, duLieu: [] });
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
        return traVe({ ok: true, rsvp: rsvp, luuBut: lb, sheetUrl: ss.getUrl() });
      }
      function loc(tab, cot) {
        var v = trang(tab).getDataRange().getValues(), r = [];
        for (var i = 1; i < v.length; i++) if (String(v[i][1]) === id) { var o = {}; cot.forEach(function (c, j) { o[c] = v[i][j]; }); r.push(o); }
        return r;
      }
      return traVe({ ok: true, rsvp: loc(TAB.RSVP, COT.RSVP), luuBut: loc(TAB.LB, COT.LuuBut) });
    }
    return traVe({ ok: true, thongTin: 'Máy chủ thiệp cưới đang hoạt động.' });
  } catch (err) { return traVe({ ok: false, loi: String(err) }); }
}
