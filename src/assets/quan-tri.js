/* Bảng điều khiển: chọn mẫu, tải ảnh/nhạc lên, soạn nội dung, xem trước, tự lưu vào du-lieu/thiep/<mã>.json.
   Chạy cùng scripts/serve.mjs (npm run dev). Không có server thì chỉ xem trước và tải file JSON. */
(function () {
  'use strict';
  var DS_MAU = window.DS_MAU || [];
  var LOAI_SK = ['Lễ Ăn Hỏi', 'Lễ Vu Quy', 'Lễ Thành Hôn', 'Tiệc cưới', 'Tiệc cưới nhà gái', 'Tiệc cưới nhà trai'];
  var $ = function (id) { return document.getElementById(id); };

  var SCHEMA = [
    { ma: 'mau', nhom: 'Mẫu thiệp', truong: [{ p: 'mau', xem: 'dau', loai: 'chon-mau', rong: true }] },
    { ma: 'giao-dien', nhom: 'Màu sắc và phông chữ', kieu: 'cai-dat', truong: [
      { p: 'giaoDien.mauNhan', xem: 'dau', tn: 'tuyChinh', n: 'Màu nhấn', moTa: 'Màu tên, nút, tiêu đề', loai: 'mau-sac' },
      { p: 'giaoDien.fontTen', xem: 'dau', tn: 'tuyChinh', n: 'Phông chữ tên, tiêu đề', moTa: 'Đủ dấu tiếng Việt', loai: 'chon-the', macDinh: '', phong: 'ten', ds: [['', 'Theo mẫu']].concat(Object.keys(window.FONT_TEN_DS || {}).map(function (k) { return [k, window.FONT_TEN_DS[k]]; })) },
      { p: 'giaoDien.fontChu', xem: 'loi-moi', tn: 'tuyChinh', n: 'Phông chữ nội dung', moTa: 'Đủ dấu tiếng Việt', loai: 'chon-the', macDinh: '', phong: 'chu', ds: [['', 'Theo mẫu']].concat(Object.keys(window.FONT_CHU_DS || {}).map(function (k) { return [k, window.FONT_CHU_DS[k]]; })) },
      { p: 'giaoDien.coChu', xem: 'loi-moi', n: 'Cỡ chữ', loai: 'chon-the', macDinh: 'vua', ds: [['nho', 'Nhỏ'], ['vua', 'Vừa'], ['lon', 'Lớn']] }
    ] },
    { ma: 'chu-re', nhom: 'Chú rể', luoi: true, truong: [
      { p: 'chuRe.ten', n: 'Tên gọi trên thiệp', ph: 'Minh Khang' }, { p: 'chuRe.hoTen', n: 'Họ và tên đầy đủ' },
      { p: 'chuRe.thuTu', n: 'Thứ bậc', ph: 'Trưởng nam', goiYDs: ['Trưởng nam', 'Thứ nam', 'Út nam', 'Con trai'] }
    ] },
    { ma: 'co-dau', nhom: 'Cô dâu', luoi: true, truong: [
      { p: 'coDau.ten', n: 'Tên gọi trên thiệp', ph: 'Ngọc Hân' }, { p: 'coDau.hoTen', n: 'Họ và tên đầy đủ' },
      { p: 'coDau.thuTu', n: 'Thứ bậc', ph: 'Trưởng nữ', goiYDs: ['Trưởng nữ', 'Thứ nữ', 'Út nữ', 'Con gái'] }
    ] },
    { ma: 'su-kien', nhom: 'Sự kiện cưới', mang: 'suKien', tenMuc: 'Sự kiện', mucMoi: { ten: 'Tiệc cưới', thoiGian: '', diaDiem: '', diaChi: '' }, truongMuc: [
      { p: 'ten', n: 'Tên sự kiện', goiYDs: LOAI_SK }, { p: 'thoiGian', n: 'Ngày giờ (dương lịch)', loai: 'ngay-gio', goiY: 'Ngày âm lịch được tự tính.' },
      { p: 'gioDonKhach', n: 'Giờ đón khách', loai: 'gio', tuyChon: true, phu: true }, { p: 'gioKhaiTiec', n: 'Giờ khai tiệc', loai: 'gio', tuyChon: true, phu: true },
      { p: 'diaDiem', n: 'Nơi tổ chức', ph: 'Tư gia nhà gái' }, { p: 'diaChi', n: 'Địa chỉ', loai: 'dai', dong: 2, rong: true },
      { p: 'banDo', n: 'Link Google Maps', tuyChon: true, phu: true, goiY: 'Để trống thì bản đồ tự tìm theo địa chỉ.' },
      { p: 'amLich', n: 'Sửa ngày âm lịch', tuyChon: true, phu: true, goiY: 'Chỉ nhập khi ngày âm lịch tự tính chưa đúng.' },
      { p: 'chinh', n: 'Dùng ngày này cho bìa thiệp và đếm ngược', loai: 'tich' }
    ], caiDat: [
      { muc: 'Hiển thị trên thiệp' },
      { p: 'hienThi.lich', xem: 'lich', n: 'Lịch tháng', moTa: 'Lịch có đánh dấu ngày cưới', loai: 'tich', macDinh: true },
      { p: 'hienThi.demNguoc', xem: 'dem-nguoc', n: 'Đếm ngược', moTa: 'Số ngày, giờ còn lại đến lễ cưới', loai: 'tich', macDinh: true }
    ] },
    { ma: 'anh', nhom: 'Ảnh cưới', moTa: 'Ảnh được tự động nén trước khi lưu để thiệp mở nhanh trên điện thoại.', truong: [
      { p: 'anh.bia', n: 'Ảnh bìa (ảnh dọc)', loai: 'anh', tien: 'bia', tieuDiem: 'anh.viTriBia', xem: 'dau', rong: true },
      { p: 'anh.album', tn: 'album', n: 'Album ảnh', loai: 'album', rong: true }
    ], caiDat: [
      { muc: 'Cách hiện ảnh' },
      { p: 'giaoDien.anhDau', xem: 'dau', n: 'Ảnh đầu thiệp', moTa: 'Trình chiếu ảnh bìa và ảnh album', loai: 'chon-the', macDinh: 'mot', ds: [['mot', 'Một ảnh'], ['mo-dan', 'Mờ dần'], ['ken-burns', 'Phóng chậm'], ['truot', 'Trượt ngang'], ['mo-rem', 'Mở rèm'], ['phong-to', 'Thu nhỏ dần'], ['tron', 'Mở vòng tròn']] },
      { p: 'giaoDien.tocDoAnhDau', xem: 'dau', n: 'Tốc độ chuyển ảnh', loai: 'chon-the', macDinh: 'vua', ds: [['nhanh', 'Nhanh'], ['vua', 'Vừa'], ['cham', 'Chậm']] },
      { p: 'giaoDien.album', tn: 'album', xem: 'album', n: 'Kiểu album ảnh', loai: 'chon-the', macDinh: 'theo-mau', ds: [['theo-mau', 'Theo mẫu'], ['luoi', 'Lưới ảnh'], ['xoay-3d', 'Xoay 3D'], ['truot', 'Trượt từng ảnh'], ['polaroid', 'Ảnh polaroid'], ['phim', 'Cuộn phim'], ['so-le', 'Lưới so le'], ['lech', 'Hai cột lệch'], ['nghieng', 'Ảnh nghiêng xen kẽ'], ['tu-nhien', 'Theo tỉ lệ ảnh']] },
      { p: 'hieuUng.anhAlbum', tn: 'album', xem: 'album', n: 'Ảnh album xuất hiện', moTa: 'Khi kéo tới album dạng lưới', loai: 'chon-the', macDinh: 'theo-mau', ds: [['theo-mau', 'Theo mẫu'], ['hai-ben', 'Trượt từ hai bên'], ['noi-len', 'Nổi lên'], ['phong-to', 'Phóng to dần'], ['xoay', 'Rơi nghiêng'], ['man-che', 'Mở màn'], ['lat', 'Lật ảnh'], ['khong', 'Không']] }
    ] },
    { ma: 'nha-trai', nhom: 'Nhà trai', luoi: true, truong: [
      { p: 'nhaTrai.cha', n: 'Cha', ph: 'Ông Nguyễn Văn An' }, { p: 'nhaTrai.me', n: 'Mẹ', ph: 'Bà Lê Thị Bình' }, { p: 'nhaTrai.diaChi', n: 'Địa chỉ', rong: true }
    ] },
    { ma: 'nha-gai', nhom: 'Nhà gái', luoi: true, truong: [{ p: 'nhaGai.cha', n: 'Cha', ph: 'Ông Trần Văn Cường' }, { p: 'nhaGai.me', n: 'Mẹ', ph: 'Bà Phạm Thị Dung' }, { p: 'nhaGai.diaChi', n: 'Địa chỉ', rong: true }] },
    { ma: 'chung', nhom: 'Dòng chữ trên thiệp', luoi: true, truong: [
      { p: 'tieuDeBia', n: 'Dòng chữ trên bìa', ph: 'Thiệp mời cưới' },
      { p: 'tieuDeDau', n: 'Dòng chữ nhỏ trên tên', ph: 'Save the date', goiY: 'Ví dụ: Save the date, Chúng mình cưới.' },
      { p: 'cauNoi', n: 'Câu nói dưới ngày cưới', ph: 'Từ hôm nay, chúng mình là một nhà.', tuyChon: true, rong: true }
    ] },
    { ma: 'loi-moi', nhom: 'Lời mời', luoi: true, truong: [
      { p: 'cauBaoTin', n: 'Câu báo tin', ph: 'Trân trọng báo tin lễ thành hôn của con chúng tôi', rong: true },
      { p: 'loiMoi', n: 'Lời mời (sau tên khách)', loai: 'dai', rong: true }, { p: 'loiCamOn', n: 'Lời cảm ơn cuối thiệp', ph: 'Rất hân hạnh được đón tiếp', rong: true }
    ] },
    { ma: 'nhac', tn: 'nhac', nhom: 'Nhạc nền', moTa: 'Bài YouTube phát qua trình phát YouTube ở cuối thiệp. Nhạc tải lên phải là bài được phép sử dụng.', truong: [
      { p: 'nhac.src', loai: 'nhac', rong: true }, { p: 'nhac.tuPhat', n: 'Tự phát nhạc khi khách mở thiệp', loai: 'tich', macDinh: true }
    ] },
    { ma: 'mung-cuoi', tn: 'mungCuoi', nhom: 'Hộp mừng cưới', truong: [{ p: 'loiMungCuoi', n: 'Lời dẫn', loai: 'dai', rong: true }],
      mang: 'mungCuoi', tenMuc: 'Tài khoản', mucMoi: { ben: 'Mừng cưới chú rể', nganHang: '', soTaiKhoan: '', chuTaiKhoan: '' }, truongMuc: [
      { p: 'anhQR', n: 'Ảnh mã QR', loai: 'anh', tien: 'qr', qr: true, rong: true },
      { p: 'ben', n: 'Tiêu đề', goiYDs: ['Mừng cưới chú rể', 'Mừng cưới cô dâu', 'Nhà trai', 'Nhà gái'] }, { p: 'nganHang', n: 'Ngân hàng' },
      { p: 'soTaiKhoan', n: 'Số tài khoản' }, { p: 'chuTaiKhoan', n: 'Chủ tài khoản' }
    ] },
    { ma: 'xac-nhan', nhom: 'Xác nhận tham dự và sổ lưu bút', kieu: 'cai-dat', truong: [
      { p: 'rsvp.bat', xem: 'xac-nhan', tn: 'rsvp', n: 'Xác nhận tham dự', moTa: 'Khách báo có đến, số người đi cùng', loai: 'tich', macDinh: true },
      { p: 'rsvp.hanChot', xem: 'xac-nhan', tn: 'rsvp', n: 'Hạn xác nhận', moTa: 'Để trống nếu không giới hạn', loai: 'ngay' },
      { p: 'luuBut.bat', xem: 'luu-but', tn: 'luuBut', n: 'Sổ lưu bút', moTa: 'Khách để lại lời chúc trên thiệp', loai: 'tich', macDinh: true }
    ] },
    { ma: 'chuyen-tinh', tn: 'chuyenTinh', nhom: 'Chuyện tình yêu', mang: 'chuyenTinhYeu', tenMuc: 'Cột mốc', mucMoi: { moc: '', tieuDe: '', noiDung: '' }, truongMuc: [
      { p: 'moc', n: 'Thời điểm', ph: 'Tháng 9 / 2019' }, { p: 'tieuDe', n: 'Tiêu đề' },
      { p: 'noiDung', n: 'Nội dung', loai: 'dai', rong: true }, { p: 'anh', n: 'Ảnh (không bắt buộc)', loai: 'anh', tien: 'chuyen', ngang: true, tieuDiem: 'viTri', xem: 'chuyen-tinh', rong: true }
    ], caiDat: [
      { p: 'giaoDien.chuyenTinh', tn: 'chuyenTinh', xem: 'chuyen-tinh', n: 'Kiểu chuyện tình yêu', moTa: 'Cách xếp các cột mốc', loai: 'chon-the', macDinh: 'theo-mau', ds: [['theo-mau', 'Theo mẫu'], ['truc-giua', 'Trục giữa'], ['uon-luon', 'Đường uốn lượn'], ['le-trai', 'Dòng bên trái'], ['the-anh', 'Thẻ ảnh'], ['nhat-ky', 'Nhật ký polaroid']] }
    ] },
    { ma: 'hieu-ung', nhom: 'Hiệu ứng chuyển động', kieu: 'cai-dat', moTa: 'Khách bật chế độ giảm chuyển động trên điện thoại sẽ không thấy hiệu ứng.', truong: [
      { p: 'hieuUng.bay', xem: 'dau', n: 'Hiệu ứng bay', moTa: 'Hình rơi, bay trên nền thiệp', loai: 'chon-the', macDinh: 'theo-mau', ds: [['theo-mau', 'Theo mẫu'], ['hoa', 'Cánh hoa rơi'], ['tim', 'Trái tim bay'], ['hoa-tim', 'Hoa và tim'], ['la', 'Lá rơi'], ['sao', 'Ánh sao'], ['tuyet', 'Tuyết rơi'], ['khong', 'Không']] },
      { p: 'hieuUng.matDo', xem: 'dau', n: 'Mật độ', moTa: 'Số lượng hình bay', loai: 'chon-the', macDinh: 'vua', ds: [['it', 'Ít'], ['vua', 'Vừa'], ['nhieu', 'Nhiều']] },
      { p: 'hieuUng.moBia', xem: 'bia', n: 'Kiểu mở bìa', moTa: 'Khi khách bấm Mở thiệp', loai: 'chon-the', macDinh: 'mo-dan', ds: [['mo-dan', 'Mờ dần'], ['truot-len', 'Trượt lên'], ['phong-to', 'Phóng to'], ['vong-tron', 'Thu vòng tròn']] },
      { p: 'hieuUng.cuon', xem: 'cuon', n: 'Khi kéo trang', moTa: 'Cách từng phần hiện ra', loai: 'chon-the', macDinh: 'mo-dan', ds: [['mo-dan', 'Hiện dần'], ['truot', 'Trượt hai bên'], ['phong-to', 'Phóng to'], ['lat', 'Lật nhẹ'], ['hai-ben', 'Hai bên vào giữa'], ['mo-ro', 'Rõ dần'], ['khong', 'Không']] },
      { p: 'hieuUng.lapLai', xem: 'cuon', n: 'Chạy lại khi kéo lên', moTa: 'Phần đã xem hiện lại hiệu ứng', loai: 'tich', macDinh: true },
      { p: 'hieuUng.banTim', xem: 'bia', n: 'Bung tim', moTa: 'Khi mở thiệp và khi gửi xác nhận', loai: 'tich', macDinh: true }
    ] },
    { ma: 'chia-se', nhom: 'Khi gửi link qua Zalo/Facebook', luoi: true, truong: [
      { p: 'chiaSe.anh', n: 'Ảnh hiện khi gửi link (ảnh ngang)', loai: 'anh', tien: 'chia-se', ngang: true, nutTao: true, rong: true },
      { p: 'chiaSe.tieuDe', n: 'Tiêu đề hiển thị', loai: 'dai', dong: 2, rong: true, ph: 'Thiệp mời cưới Minh Khang & Ngọc Hân' },
      { p: 'chiaSe.moTa', n: 'Mô tả ngắn', loai: 'dai', dong: 4, rong: true, ph: 'Trân trọng kính mời quý khách tới dự lễ thành hôn của chúng tôi.' }
    ] },
    { ma: 'gui', nhom: 'Gửi thiệp cho khách mời', kieu: 'gui' },
    { ma: 'nang-cao', nhom: 'Nâng cao', truong: [
      { p: 'apiUrl', n: 'Địa chỉ Apps Script riêng', tuyChon: true, rong: true, goiY: 'Để trống để dùng địa chỉ chung trong du-lieu/cau-hinh.json.' },
      { p: 'anThuongHieu', n: 'Ẩn dòng ghi nguồn cuối thiệp (gói Cao cấp)', loai: 'tich' }
    ] }
  ];

  var duLieu = {}, idHienTai = '', coApi = false, dsNhac = [], form = $('form'), iframe = $('xem');
  // Chế độ online (trang /tao-thiep/): khách tự làm thiệp, dữ liệu lưu qua Google Apps Script + Google Drive
  var ONLINE = window.CHE_DO === 'online', API_WEB = ((window.CAU_HINH || {}).apiUrl || '').trim(), khoaSua = '';
  if (ONLINE) SCHEMA = SCHEMA.filter(function (g) { return g.ma !== 'nang-cao'; });
  else SCHEMA = SCHEMA.filter(function (g) { return g.ma !== 'gui'; });
  /* thử lại khi máy chủ Google tạm bận (quá nhiều yêu cầu cùng lúc, mất mạng); không thử lại lỗi do người dùng
     (sai mã, thiệp khoá, hết hạn, file không hợp lệ) */
  function loiTamThoi(e) {
    var m = String((e && e.message) || e || '');
    if (/sai mã|không đúng|khoá|hết hạn|không hợp lệ|quá lớn|chỉ nhận|đã dùng|cần nhập|quá dài|không tồn tại|chưa ghi tên|không còn được cung cấp|không nhận/i.test(m)) return false;
    return true;
  }
  function thuLai(viec, khiThuLai) {
    var cho = [1500, 4000, 9000];
    return (function lan(i) {
      return viec().catch(function (e) {
        if (i >= cho.length || !loiTamThoi(e)) throw e;
        if (khiThuLai) khiThuLai(i + 1);
        return new Promise(function (ok) { setTimeout(ok, cho[i] + Math.random() * 800); }).then(function () { return lan(i + 1); });
      });
    })(0);
  }
  function goiWeb(goi) {
    return fetch(API_WEB, { method: 'POST', body: JSON.stringify(goi) }).then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) { var e = new Error(j.loi || 'Máy chủ báo lỗi.'); e.canTen = !!j.canTen; throw e; } return j; });
  }
  function docWeb(thamSo) {
    return fetch(API_WEB + (API_WEB.indexOf('?') < 0 ? '?' : '&') + thamSo).then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.loi || 'Máy chủ báo lỗi.'); return j; });
  }
  /* cấu hình của cửa hàng (trang quản trị → Cấu hình): mẫu đang ẩn, chức năng theo gói (máy chủ cũng kiểm tra) */
  var cauHinhSP = { mauAn: [], nhac: null }; // nhac: thư viện nhạc do quản trị cấu hình; null = dùng danh sách trong cau-hinh.json
  if (ONLINE && API_WEB) docWeb('action=cauHinhSP').then(function (j) { cauHinhSP.mauAn = j.mauAn || []; if (Array.isArray(j.nhac)) cauHinhSP.nhac = j.nhac; }).catch(function () {});
  function dsMauHien(dangDung) { return DS_MAU.filter(function (m) { return m.id === dangDung || cauHinhSP.mauAn.indexOf(m.id) < 0; }); }
  function mauMacDinh() { var ds = dsMauHien(); return ds.some(function (m) { return m.id === 'song-hy'; }) || !ds.length ? 'song-hy' : ds[0].id; }
  function tinhNangGoi() { return ONLINE && typeof goiHienTai !== 'undefined' && goiHienTai && goiHienTai.tinhNang || null; }
  function coTN(k) { var tn = tinhNangGoi(); return !k || !tn || tn[k] !== false; }
  function soAnhGoi() { var tn = tinhNangGoi(); return tn && tn.soAnh > 0 ? tn.soAnh : 0; }
  function tenGoiHienTai() { return goiHienTai && goiHienTai.thu ? 'bản dùng thử' : 'gói ' + ((goiHienTai && goiHienTai.tenGoi) || ''); }
  function oKhoaGoi(ten) {
    return '<p class="khoa-goi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>' +
      (ten ? '<b>' + esc(ten) + '</b> không' : 'Không') + ' có trong ' + esc(tenGoiHienTai()) + '. Liên hệ cửa hàng để nâng cấp gói.</span></p>';
  }
  function base64(blob) {
    return new Promise(function (ok, loi) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = loi; r.readAsDataURL(blob); });
  }

  /* ---------- tiện ích ---------- */
  function lay(o, p) { return p.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function dat(o, p, v) {
    var ks = p.split('.'), x = o;
    for (var i = 0; i < ks.length - 1; i++) { if (typeof x[ks[i]] !== 'object' || x[ks[i]] === null) x[ks[i]] = {}; x = x[ks[i]]; }
    if (v === '' || v === undefined || (Array.isArray(v) && !v.length)) delete x[ks[ks.length - 1]]; else x[ks[ks.length - 1]] = v;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function khongDau(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function tenNgauNhien(tien, duoi) { return tien + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) + duoi; }
  function api(url, tuyChon) {
    return fetch(url, tuyChon).then(function (r) { return r.json().then(function (j) { if (!j.ok) throw new Error(j.loi || 'Lỗi máy chủ.'); return j; }); });
  }
  var tbHen;
  function trangThai(s, loi) { var e = $('trang-thai'); e.textContent = s; e.classList.toggle('loi', !!loi); e.classList.toggle('dang-tai', !loi && /^Đang/.test(s)); }
  /* kiểm tra trường bắt buộc: viền đỏ + dòng báo dưới ô, xoá báo khi người dùng nhập lại */
  function kiemTraForm(f) {
    var dau = null;
    f.querySelectorAll('input, textarea, select').forEach(function (i) {
      var o = i.closest('.o'), v = String(i.value || '').trim(), ten = i.getAttribute('data-ten-truong') || 'thông tin này', loi = '';
      if (i.required && !v) loi = 'Vui lòng nhập ' + ten + '.';
      else if (v && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) loi = ten + ' không hợp lệ.';
      baoLoiTruong(i, loi);
      if (loi && !dau) dau = i;
      if (o && !i.dataset.coNghe) { i.dataset.coNghe = '1'; i.addEventListener('input', function () { baoLoiTruong(i, ''); }); }
    });
    if (dau) dau.focus();
    return !dau;
  }
  function baoLoiTruong(i, loi) {
    var o = i.closest('.o'); if (!o) return;
    o.classList.toggle('o-loi', !!loi); i.setAttribute('aria-invalid', loi ? 'true' : 'false');
    var p = o.querySelector('.loi-truong');
    if (loi && !p) { p = document.createElement('small'); p.className = 'loi-truong'; o.appendChild(p); }
    if (p) { p.textContent = loi.charAt(0).toUpperCase() + loi.slice(1); p.hidden = !loi; }
  }
  function batBuoc(i, bat) { i.required = bat; var s = i.closest('.o').querySelector('.sao'); if (s) s.hidden = !bat; }
  function dangTai(el, bat) { if (el) el.classList.toggle('dang-tai', !!bat); } // hiện biểu tượng xoay trong lúc chờ máy chủ

  /* ---------- các ô nhập ---------- */
  function oNhap(t, giaTri, ten) {
    return '<div class="o-boc' + (t.rong ? ' rong' : '') + '">' + oNhapTrong(t, giaTri, ten) + '</div>';
  }
  function nhan(t) { return esc(t.n) + (t.tuyChon ? ' <em class="tuy-chon">không bắt buộc</em>' : ''); }
  function oNhapTrong(t, giaTri, ten) {
    var goiY = t.goiY ? '<span class="goi-y">' + esc(t.goiY) + '</span>' : '';
    var ph = t.ph ? ' placeholder="' + esc(t.ph) + '"' : '';
    switch (t.loai) {
      case 'chon-the':
        var hienTai = giaTri === undefined ? t.macDinh : giaTri;
        return '<div class="o"><span class="nhan">' + nhan(t) + '</span><div class="cac-the" role="radiogroup">' + t.ds.map(function (x) {
          var kieuChu = t.phong && x[0] ? ' style="font-family:' + esc(x[1]) + (t.phong === 'ten' ? ';font-size:1.05rem' : '') + '"' : '';
          return '<button type="button" role="radio" aria-checked="' + (x[0] === hienTai) + '" class="the' + (x[0] === hienTai ? ' chon' : '') + '"' + kieuChu + ' data-the="' + ten + '" data-gia-tri="' + x[0] + '">' + esc(x[1]) + '</button>';
        }).join('') + '</div>' + (t.phong && !t.moTa ? '<p class="goi-y">Phông nào cũng có đủ dấu tiếng Việt. Bấm để xem ngay trên thiệp.</p>' : '') + '</div>';
      case 'mau-sac':
        return '<div class="o"><span class="nhan">' + nhan(t) + '</span><div class="o-mau-sac"><input type="color" data-ten="' + ten + '" value="' + esc(giaTri || '#a8344a') + '"' + (giaTri ? '' : ' data-trong') + '>' +
          '<span class="ma-mau">' + (giaTri ? esc(giaTri) : 'Theo mẫu') + '</span>' + (giaTri ? '<button type="button" class="nut nut-nho" data-bo-mau="' + ten + '">Dùng màu của mẫu</button>' : '') + '</div></div>';
      case 'tich':
        var bat = giaTri === undefined ? !!t.macDinh : !!giaTri;
        return '<label class="o ngang o-tich"><input type="checkbox" data-ten="' + ten + '"' + (bat ? ' checked' : '') + '> <span>' + esc(t.n) + '</span></label>';
      case 'chon-mau':
        return '<div class="luoi-mau">' + dsMauHien(giaTri).map(function (m) {
          return '<button type="button" class="o-mau' + (m.id === giaTri ? ' chon' : '') + '" data-chon-mau="' + m.id + '"><img src="/assets/mau/' + m.id + '-bia.jpg" alt="" loading="lazy">' + esc(m.ten) + '</button>';
        }).join('') + '</div>';
      case 'anh':
        var cho = anhDangCho(ten), nenA = cho ? nenAnhCss(cho.url) : giaTri ? nenAnhCss(giaTri, nenTam[giaTri]) : '';
        return '<div class="o-anh' + (t.qr ? ' qr' : '') + (t.ngang ? ' ngang' : '') + '" data-o-anh="' + ten + '">' +
          '<div class="xem-anh' + (cho ? ' dang-tai-anh' : '') + '" style="' + nenA + '">' + (giaTri || cho ? '' : 'Chưa có ảnh') + '</div>' +
          '<div><div class="ten-o">' + esc(t.n) + (laManHep() ? '' : ' <span class="goi-y">(có thể kéo thả ảnh vào)</span>') + '</div><div class="hang-nut" style="justify-content:flex-start">' +
          '<button type="button" class="nut nut-nho" data-tai-anh="' + ten + '" data-tien="' + t.tien + '"' + (t.qr ? ' data-qr' : '') + (cho ? ' disabled' : '') + '>Chọn ảnh</button>' +
          (t.nutTao ? '<button type="button" class="nut nut-nho" id="nut-tao-chia-se">Tạo từ ảnh bìa</button>' : '') +
          (giaTri && !cho ? '<button type="button" class="nut nut-nho" data-bo-anh="' + ten + '">Bỏ ảnh</button>' : '') + '</div>' +
          (ONLINE ? '<input type="hidden" data-ten="' + ten + '" value="' + esc(giaTri) + '">' // khách không cần thấy đường dẫn ảnh
            : '<input type="text" data-ten="' + ten + '" value="' + esc(giaTri) + '" placeholder="/anh/ma-thiep/ten-file.jpg" aria-label="Đường dẫn ảnh">') + (cho ? '<p class="tien-trinh dang-tai">Đang tải ảnh lên…</p>' : '<p class="tien-trinh"></p>') + '</div></div>' +
          (t.tieuDiem && giaTri && !cho ? oChonDiem(t, giaTri, ten) : '');
      case 'album':
        var ds = giaTri || [], dsCho = albumCho.filter(function (c) { return c.goc === duLieu; });
        var duAnh = gioiHanAlbum() && ds.length + dsCho.length >= gioiHanAlbum();
        return '<div class="o"><span>' + esc(t.n) + '</span></div>' +
          (duAnh ? '<div class="vung-tha du" id="vung-album" aria-disabled="true">Đã đủ ' + gioiHanAlbum() + ' ảnh album của ' + esc(tenGoiHienTai()) + '. Xoá bớt ảnh để thêm ảnh khác.</div>'
            : '<div class="vung-tha" id="vung-album" tabindex="0" role="button">' + (laManHep() ? '<b>Chọn ảnh từ điện thoại</b> (chọn được nhiều ảnh)' : '<b>Kéo thả ảnh vào đây</b> hoặc bấm để chọn nhiều ảnh') + '</div>') +
          (ds.length > 1 ? '<p class="goi-y">Bấm số thứ tự trên ảnh để chuyển ảnh tới vị trí khác.</p>' : '') +
          '<div class="luoi-album">' + ds.map(function (a, i) {
            return '<div class="album-o"' + (nenTam[a] ? ' style="' + nenAnhCss(nenTam[a]) + '"' : '') + '><img src="' + esc(a) + '" alt="" loading="lazy">' +
              '<button type="button" class="so" data-album="vi-tri" data-i="' + i + '" aria-label="Đổi vị trí ảnh ' + (i + 1) + '">' + (i + 1) + '</button>' +
              '<button type="button" class="xoa-anh" data-album="xoa" data-i="' + i + '" aria-label="Xoá ảnh ' + (i + 1) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="cc">' +
              '<button type="button" data-album="trai" data-i="' + i + '" aria-label="Đưa lên trước"' + (i ? '' : ' disabled') + '>‹</button>' +
              '<button type="button" data-album="phai" data-i="' + i + '" aria-label="Đưa ra sau"' + (i < ds.length - 1 ? '' : ' disabled') + '>›</button></div></div>';
          }).join('') + dsCho.map(function (c) {
            return '<div class="album-o album-cho' + (c.duongDan ? ' xong' : '') + '" data-cho="' + c.id + '"><img src="' + c.url + '" alt=""><span class="vong" role="img" aria-label="' + (c.duongDan ? 'Đã tải xong' : 'Đang tải ảnh lên') + '"></span></div>';
          }).join('') + '</div><p class="dem-anh' + (dsCho.length ? ' dang-tai' : '') + '" id="dem-album">' + (dsCho.length ? 'Đang tải ' + albumDem.xong + '/' + albumDem.tong + ' ảnh…' : gioiHanAlbum() ? ds.length + ' / ' + gioiHanAlbum() + ' ảnh · ' + tenGoiHienTai() + ' tải được tối đa ' + gioiHanAlbum() + ' ảnh album' +
            (ds.length > gioiHanAlbum() ? ', thiệp chỉ hiện ' + gioiHanAlbum() + ' ảnh đầu' : '') : ds.length + ' ảnh') + '</p>';
      case 'nhac':
        var coTrongDs = !giaTri || dsNhac.some(function (b) { return b.duongDan === giaTri; });
        var bai = function (duongDan, tenBai, phu) {
          return '<label class="bai' + ((giaTri || '') === duongDan ? ' chon' : '') + '"><input type="radio" name="chon-nhac" value="' + esc(duongDan) + '"' + ((giaTri || '') === duongDan ? ' checked' : '') + '>' +
            '<span>' + esc(tenBai) + (phu ? '<small>' + esc(phu) + '</small>' : '') + '</span>' +
            (duongDan ? '<button type="button" class="nut-nghe" data-nghe="' + esc(duongDan) + '" aria-label="Nghe thử" aria-pressed="false">' + IC_PHAT + '</button>' : '<span></span>') + '</label>';
        };
        return '<div class="ds-nhac">' + bai('', 'Không dùng nhạc nền', '') +
          (coTrongDs ? '' : bai(giaTri, giaTri.split('/').pop(), 'Nhạc riêng của thiệp')) +
          dsNhac.map(function (b) { return bai(b.duongDan, b.ten, b.yt ? 'YouTube' : b.kb ? Math.round(b.kb / 102.4) / 10 + ' MB · thư viện' : 'thư viện'); }).join('') + '</div>' +
          '<label class="o"><span class="nhan">Hoặc dán link YouTube của bài hát</span><input type="url" id="o-youtube" placeholder="https://www.youtube.com/watch?v=…" value="' + esc(/youtu/.test(giaTri || '') && !dsNhac.some(function (b) { return b.duongDan === giaTri; }) ? giaTri : '') + '"></label>' +
          '<div class="hang-nut" style="justify-content:flex-start"><button type="button" class="nut nut-nho" id="nut-tai-nhac"' + (coApi || ONLINE ? '' : ' disabled') + '>' + (ONLINE ? 'Tải nhạc của bạn lên (.mp3, tối đa 10 MB)' : 'Tải nhạc mới lên thư viện') + '</button>' +
          '<span class="tien-trinh" id="tien-trinh-nhac"></span></div>' + (ONLINE ? '' : '<p class="goi-y">Nhạc trong thư viện dùng lại được cho mọi thiệp. Chỉ bài đang được chọn mới được đưa lên mạng.</p>');
    }
    var o;
    if (t.loai === 'dai') o = '<textarea rows="' + (t.dong || 3) + '" data-ten="' + ten + '"' + ph + '>' + esc(giaTri) + '</textarea>';
    else {
      var kieu = t.loai === 'ngay-gio' ? 'datetime-local' : t.loai === 'ngay' ? 'date' : t.loai === 'gio' ? 'time' : 'text', dl = t.goiYDs ? ' list="ds-' + khongDau(ten) + '"' : '';
      o = '<input type="' + kieu + '" data-ten="' + ten + '" value="' + esc(giaTri) + '"' + dl + ph + '>' +
        (t.goiYDs ? '<datalist id="ds-' + khongDau(ten) + '">' + t.goiYDs.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' : '');
    }
    return '<label class="o"><span class="nhan">' + nhan(t) + '</span>' + o + goiY + '</label>';
  }

  /* chọn điểm giữ khi ảnh bị cắt vào khung: chạm vào chỗ cần giữ (thường là khuôn mặt) */
  function tenTieuDiem(t, ten) { return /\.\d+\./.test(ten) ? ten.replace(/[^.]+$/, t.tieuDiem) : t.tieuDiem; }
  function layTheoTen(ten) {
    var ks = ten.split('.');
    if (/^\d+$/.test(ks[1] || '')) { var muc = (duLieu[ks[0]] || [])[+ks[1]]; return muc ? muc[ks.slice(2).join('.')] : undefined; }
    return lay(duLieu, ten);
  }
  function oChonDiem(t, anh, ten) {
    var td = tenTieuDiem(t, ten), v = String(layTheoTen(td) || ''), m = v.match(/^([\d.]+)% ([\d.]+)%$/);
    var x = m ? +m[1] : 50, y = m ? +m[2] : 20;
    return '<details class="them-tuy-chon chon-diem-boc"' + (m ? ' open' : '') + '><summary>Chỉnh phần ảnh được giữ khi cắt vào khung</summary>' +
      '<p class="goi-y">Chạm vào chỗ cần giữ trong ảnh, thường là khuôn mặt. Thiệp ưu tiên giữ phần này khi khung không vừa ảnh.</p>' +
      '<div class="chon-diem" data-chon-diem="' + td + '" data-xem="' + (t.xem || '') + '" role="button" tabindex="0" aria-label="Chọn phần ảnh được giữ">' +
      '<img src="' + esc(anh) + '" alt="" draggable="false"><span class="diem" style="left:' + x + '%;top:' + y + '%"></span></div>' +
      (m ? '<button type="button" class="nut nut-nho" data-bo-diem="' + td + '">Dùng mặc định</button>' : '') + '</details>';
  }
  function hangCaiDat(t, giaTri, ten) {
    if (t.muc) return '<h4 class="muc-cd">' + esc(t.muc) + '</h4>';
    var trai = '<div class="hang-nhan"><b>' + esc(t.n) + '</b>' + (t.moTa ? '<small>' + esc(t.moTa) + '</small>' : '') + '</div>';
    if (t.loai === 'tich') {
      var bat = giaTri === undefined ? !!t.macDinh : !!giaTri;
      return '<label class="hang-cd hang-cong-tac">' + trai + '<span class="cong-tac"><input type="checkbox" role="switch" data-ten="' + ten + '"' + (bat ? ' checked' : '') + '><i></i></span></label>';
    }
    return '<div class="hang-cd">' + trai + '<div class="hang-gt">' + oNhapTrong(t, giaTri, ten) + '</div></div>';
  }

  /* điện thoại: mỗi phần thu gọn, chỉ mở một phần một lúc; máy tính: mở hết */
  var moNhom = { mau: true };
  function tomTat(g) {
    var n = function (k) { return (duLieu[k] || []).length; }, ten = function (p) { return lay(duLieu, p) || ''; };
    switch (g.ma) {
      case 'mau': var m = DS_MAU.filter(function (x) { return x.id === duLieu.mau; })[0]; return m ? m.ten : '';
      case 'chung': return ten('tieuDeBia');
      case 'chu-re': return ten('chuRe.ten'); case 'co-dau': return ten('coDau.ten');
      case 'nha-trai': return ten('nhaTrai.cha'); case 'nha-gai': return ten('nhaGai.cha');
      case 'su-kien': return n('suKien') ? n('suKien') + ' sự kiện' : 'Chưa có';
      case 'anh': var a = (lay(duLieu, 'anh.album') || []).length; return (ten('anh.bia') ? 'Có ảnh bìa' : 'Chưa có ảnh bìa') + (a ? ' · ' + a + ' ảnh' : '');
      case 'nhac': var src = ten('nhac.src'); if (!src) return 'Không dùng'; var b = dsNhac.filter(function (x) { return x.duongDan === src; })[0]; return b ? b.ten : (ten('nhac.tenBai') || 'Nhạc riêng');
      case 'chuyen-tinh': return n('chuyenTinhYeu') ? n('chuyenTinhYeu') + ' cột mốc' : 'Chưa có';
      case 'mung-cuoi': return n('mungCuoi') ? n('mungCuoi') + ' tài khoản' : 'Chưa có';
      case 'xac-nhan': return [lay(duLieu, 'rsvp.bat') === false ? '' : 'Xác nhận', lay(duLieu, 'luuBut.bat') === false ? '' : 'lưu bút'].filter(Boolean).join(', ') || 'Đang tắt';
      default: return '';
    }
  }
  function ganXem(html, t) { return t.xem ? html.replace(/^<(\w+) class="/, '<$1 data-xem="' + t.xem + '" class="') : html; }
  function dungForm() {
    var y = window.scrollY, dang = document.activeElement, tenDang = '', chonDang = null;
    if (dang && form.contains(dang)) {
      tenDang = dang.getAttribute('data-ten') || '';
      try { if (dang.selectionStart != null) chonDang = [dang.selectionStart, dang.selectionEnd]; } catch (e) {}
    }
    form.innerHTML = SCHEMA.map(function (g, gi) {
      var khoaNhom = !coTN(g.tn), daBao = {}, mo = !!moNhom[g.ma], tt = khoaNhom ? 'Không có trong gói' : tomTat(g);
      var lop = (g.kieu || '') + (khoaNhom ? ' bi-khoa-goi' : '') + (mo ? ' mo' : '');
      var h = '<fieldset id="phan-' + g.ma + '" class="' + lop.trim() + '"><legend><button type="button" class="mo-nhom" data-mo-nhom="' + g.ma + '" aria-expanded="' + mo + '">' +
        '<span class="ten-nhom">' + esc(g.nhom) + '</span>' + '<span class="tom-tat">' + esc(tt) + '</span>' +
        '<svg class="mui" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></legend>';
      if (khoaNhom) return h + oKhoaGoi('') + '</fieldset>';
      h += g.moTa ? '<p class="mo-ta-nhom">' + esc(g.moTa) + '</p>' : '';
      var khoaTruong = function (t) { if (coTN(t.tn)) return null; if (daBao[t.tn]) return ''; daBao[t.tn] = 1; return oKhoaGoi(t.tn === 'tuyChinh' ? 'Đổi màu, phông chữ' : t.n); };
      var dongCD = function (t) { var k = khoaTruong(t); return k !== null ? k : ganXem(hangCaiDat(t, t.p && lay(duLieu, t.p), t.p), t); };
      if (g.truong && g.kieu === 'cai-dat') h += '<div class="ds-cd">' + g.truong.map(dongCD).join('') + '</div>';
      else if (g.truong) h += '<div class="luoi2">' + g.truong.map(function (t) { var k = khoaTruong(t); return k !== null ? k : ganXem(oNhap(t, lay(duLieu, t.p), t.p), t); }).join('') + '</div>';
      if (g.kieu === 'gui') h += oGuiThiep();
      if (g.mang) {
        var dsMuc = duLieu[g.mang] || [];
        h += dsMuc.map(function (muc, i) {
          var o = function (t) { return oNhap(t, muc[t.p], g.mang + '.' + i + '.' + t.p); };
          var chinh = g.truongMuc.filter(function (t) { return !t.phu; }), phu = g.truongMuc.filter(function (t) { return t.phu; });
          var coPhu = phu.some(function (t) { return muc[t.p]; });
          return '<div class="muc"><div class="muc-dau"><span>' + esc(g.tenMuc) + ' ' + (i + 1) + '</span><span class="muc-nut">' +
            (dsMuc.length > 1 ? '<button type="button" class="nut-dich" data-dich="' + g.mang + '" data-i="' + i + '" data-huong="-1" aria-label="Đưa ' + esc(g.tenMuc.toLowerCase()) + ' ' + (i + 1) + ' lên trên"' + (i ? '' : ' disabled') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>' +
              '<button type="button" class="nut-dich" data-dich="' + g.mang + '" data-i="' + i + '" data-huong="1" aria-label="Đưa ' + esc(g.tenMuc.toLowerCase()) + ' ' + (i + 1) + ' xuống dưới"' + (i < dsMuc.length - 1 ? '' : ' disabled') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' : '') +
            '<button type="button" class="nut-xoa" data-xoa="' + g.mang + '" data-i="' + i + '">Xoá</button></span></div>' +
            '<div class="luoi2">' + chinh.map(o).join('') + '</div>' +
            (phu.length ? '<details class="them-tuy-chon"' + (coPhu ? ' open' : '') + '><summary>Thêm tuỳ chọn</summary><div class="luoi2">' + phu.map(o).join('') + '</div></details>' : '') + '</div>';
        }).join('') + '<button type="button" class="nut-them" data-them="' + gi + '">+ Thêm ' + esc(g.tenMuc.toLowerCase()) + '</button>';
      }
      if (g.caiDat) h += '<div class="ds-cd cd-phan">' + g.caiDat.map(dongCD).join('') + '</div>';
      return h + '</fieldset>';
    }).join('');
    $('muc-luc').innerHTML = SCHEMA.map(function (g) { return '<a href="#phan-' + g.ma + '"' + (moNhom[g.ma] ? ' class="dang"' : '') + '>' + esc(g.nhom.replace('Khi gửi link qua ', 'Chia sẻ ').replace('Xác nhận tham dự và sổ lưu bút', 'Xác nhận, lưu bút')) + '</a>'; }).join('');
    $('bao-demo').hidden = idHienTai !== 'demo';
    capNhatNutNghe();
    window.scrollTo(0, y);
    if (tenDang) { // dựng lại form (ảnh tải xong…) không làm mất ô đang gõ
      var moi = form.querySelector('[data-ten="' + tenDang.replace(/["\\]/g, '') + '"]');
      if (moi) { moi.focus({ preventScroll: true }); if (chonDang) try { moi.setSelectionRange(chonDang[0], chonDang[1]); } catch (e) {} }
    }
  }
  function linkThiep() { var a = $('mo-thiep'); return a && idHienTai ? new URL(a.getAttribute('href'), location.href).href : ''; }
  function oGuiThiep() {
    var url = linkThiep(), ql = $('link-ql') ? $('link-ql').getAttribute('href') : '';
    return '<p class="mo-ta-nhom">Lưu thiệp trước khi gửi. Khách mời mở link trên điện thoại, không cần cài ứng dụng.</p>' +
      '<label class="o"><span class="nhan">Link thiệp</span><input type="text" readonly id="o-link-gui" value="' + esc(url) + '"></label>' +
      '<div class="hang-nut hang-gui"><button type="button" class="nut nut-chinh" id="nut-chia-se">Chia sẻ link</button>' +
      '<button type="button" class="nut" id="nut-chep-link">Sao chép link</button>' +
      (ql && ql !== '/quan-ly/' ? '<a class="nut" href="' + esc(ql) + '" target="_blank" rel="noopener">Link mời theo tên khách</a>' : '') + '</div>';
  }
  function chepChu(chu) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(chu);
    return new Promise(function (ok, loi) { var t = document.createElement('textarea'); t.value = chu; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { loi(e); } t.remove(); });
  }
  /* thông báo nhỏ ở đáy, có nút Hoàn tác */
  var henBao = 0;
  function baoHoanTac(chu, hoanTac) {
    var b = $('bao-nho');
    if (!b) { b = document.createElement('div'); b.id = 'bao-nho'; b.className = 'bao-nho'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = '<span></span>' + (hoanTac ? '<button type="button" class="nut nut-nho">Hoàn tác</button>' : '');
    b.firstChild.textContent = chu; b.hidden = false;
    if (hoanTac) b.querySelector('button').onclick = function () { b.hidden = true; hoanTac(); };
    clearTimeout(henBao); henBao = setTimeout(function () { b.hidden = true; }, hoanTac ? 6000 : 2600);
  }
  /* hộp thoại riêng thay cho alert / confirm / prompt của trình duyệt; trả về Promise
     o: { tieuDe, noiDung, nutOk, nutHuy, nguy (nút đỏ), nhap: { nhan, giaTri, kieu, min, max } } */
  var hopTB = null, xongTB = null;
  function hopThoai(o) {
    if (xongTB) { var cu = xongTB; xongTB = null; cu(o.nhap ? null : false); }
    if (!hopTB) {
      hopTB = document.createElement('dialog'); hopTB.className = 'hop-tb'; hopTB.setAttribute('aria-labelledby', 'td-tb'); hopTB.setAttribute('aria-describedby', 'nd-tb');
      document.body.appendChild(hopTB);
      hopTB.addEventListener('cancel', function (e) { e.preventDefault(); traTB(false); });
      hopTB.addEventListener('click', function (e) { if (e.target === hopTB || e.target.closest('[data-tb-huy]')) traTB(false); });
      hopTB.addEventListener('submit', function (e) { e.preventDefault(); traTB(true); });
    }
    hopTB.dataset.nhap = o.nhap ? '1' : '';
    hopTB.innerHTML = '<form class="hop" novalidate><button type="button" class="dong-hop" data-tb-huy aria-label="Đóng" title="Đóng">×</button>' +
      '<h2 id="td-tb"></h2><p class="tb-noi-dung" id="nd-tb"></p>' +
      (o.nhap ? '<label class="o"><span class="nhan"></span><input name="gt" required></label><p class="loi" id="loi-tb"></p>' : '') +
      '<div class="hang-nut">' + (o.nutHuy ? '<button type="button" class="nut" data-tb-huy></button>' : '') +
      '<button type="submit" class="nut nut-chinh' + (o.nguy ? ' nut-nguy' : '') + '"></button></div></form>';
    hopTB.querySelector('h2').textContent = o.tieuDe || 'Thông báo';
    hopTB.querySelector('.tb-noi-dung').textContent = o.noiDung || '';
    hopTB.querySelector('.tb-noi-dung').hidden = !o.noiDung;
    hopTB.querySelector('[type=submit]').textContent = o.nutOk || 'Đóng';
    var nh = hopTB.querySelector('.hang-nut [data-tb-huy]'); if (nh) nh.textContent = o.nutHuy;
    var inp = hopTB.querySelector('input[name=gt]');
    if (inp) {
      hopTB.querySelector('.o .nhan').textContent = o.nhap.nhan || '';
      inp.type = o.nhap.kieu || 'text'; inp.value = o.nhap.giaTri == null ? '' : o.nhap.giaTri;
      if (o.nhap.min != null) inp.min = o.nhap.min; if (o.nhap.max != null) inp.max = o.nhap.max;
      if (inp.type === 'number') inp.inputMode = 'numeric';
    }
    return new Promise(function (ok) {
      xongTB = ok;
      if (!hopTB.open) hopTB.showModal();
      var dau = inp || (o.nguy && nh) || hopTB.querySelector('[type=submit]');
      dau.focus(); if (inp && inp.select) inp.select();
    });
  }
  function traTB(dongY) {
    var inp = hopTB.querySelector('input[name=gt]'), v = dongY;
    if (inp) {
      if (dongY && !inp.checkValidity()) {
        var l = $('loi-tb'); if (l) l.textContent = inp.type === 'number' ? 'Nhập số từ ' + inp.min + ' đến ' + inp.max + '.' : 'Vui lòng nhập giá trị.';
        inp.focus(); return;
      }
      v = dongY ? inp.value : null;
    }
    var ok = xongTB; xongTB = null; hopTB.close();
    if (ok) ok(v);
  }
  function thongBao(noiDung, tieuDe) { return hopThoai({ tieuDe: tieuDe || 'Thông báo', noiDung: noiDung, nutOk: 'Đã hiểu' }); }
  function xacNhan(noiDung, o) {
    o = o || {};
    return hopThoai({ tieuDe: o.tieuDe || 'Xác nhận', noiDung: noiDung, nutOk: o.nutOk || 'Đồng ý', nutHuy: o.nutHuy || 'Huỷ', nguy: o.nguy });
  }

  function laManHep() { return !window.matchMedia('(min-width: 1100px)').matches; }
  function moPhan(ma, cuon) { // điện thoại: mở một phần, đóng các phần khác
    var dangMo = !!moNhom[ma];
    if (document.body.dataset.xem === 'nho') cheDoXem('');
    if (ma !== 'nhac' && dangNghe) dungNghe();
    if (laManHep()) moNhom = {};
    moNhom[ma] = laManHep() ? !dangMo || cuon : true;
    form.querySelectorAll('fieldset').forEach(function (f) {
      var m = !!moNhom[f.id.replace('phan-', '')]; f.classList.toggle('mo', m);
      var b = f.querySelector('.mo-nhom'); if (b) b.setAttribute('aria-expanded', String(m));
    });
    $('muc-luc').querySelectorAll('a').forEach(function (a) { a.classList.toggle('dang', a.getAttribute('href') === '#phan-' + ma && !!moNhom[ma]); });
    var f = $('phan-' + ma);
    if (f && moNhom[ma] && (cuon || laManHep())) f.scrollIntoView({ block: 'start', behavior: 'smooth' });
    var a = $('muc-luc').querySelector('a.dang'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function datTheoTen(ten, v) { // "suKien.0.ten" hoặc "chuRe.ten"
    var ks = ten.split('.');
    if (/^\d+$/.test(ks[1] || '')) { var muc = duLieu[ks[0]][+ks[1]], k = ks.slice(2).join('.'); if (v === '' || v === undefined) delete muc[k]; else muc[k] = v; }
    else dat(duLieu, ten, v);
  }

  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'o-youtube') {
      var v = el.value.trim();
      if (!v || /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(v)) { dat(duLieu, 'nhac.src', v || undefined); dat(duLieu, 'nhac.tenBai', undefined); thayDoi(true); }
      return;
    }
    if (el.name === 'chon-nhac') {
      dat(duLieu, 'nhac.src', el.value || undefined);
      var bChon = dsNhac.filter(function (b) { return b.duongDan === el.value; })[0];
      dat(duLieu, 'nhac.tenBai', bChon && bChon.yt ? bChon.ten : undefined);
      form.querySelectorAll('.bai').forEach(function (b) { b.classList.toggle('chon', b.contains(el)); });
      return thayDoi();
    }
    var ten = el.getAttribute('data-ten'); if (!ten) return;
    var v = el.type === 'checkbox' ? el.checked : el.value;
    datTheoTen(ten, v);
    if (el.type === 'color') { el.removeAttribute('data-trong'); var mm = el.parentNode.querySelector('.ma-mau'); if (mm) mm.textContent = v; }
    if (/\.chinh$/.test(ten) && v === true) {
      (duLieu.suKien || []).forEach(function (s, i) { if (i !== +ten.split('.')[1]) delete s.chinh; });
      form.querySelectorAll('[data-ten$=".chinh"]').forEach(function (c) { if (c !== el) c.checked = false; });
    }
    var o = el.closest('[data-o-anh]');
    if (o) capNhatOAnh(o, el.value);
    thayDoi(laOGo(el));
  });

  form.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.them != null) {
      var g = SCHEMA[+b.dataset.them]; duLieu[g.mang] = duLieu[g.mang] || []; duLieu[g.mang].push(JSON.parse(JSON.stringify(g.mucMoi)));
      dungForm(); thayDoi();
    } else if (b.dataset.xoa) {
      var gx = SCHEMA.filter(function (x) { return x.mang === b.dataset.xoa; })[0], ix = +b.dataset.i, mx = duLieu[b.dataset.xoa][ix] || {};
      var tenX = mx.ten || mx.tieuDe || mx.ben || mx.moc || (gx.tenMuc + ' ' + (ix + 1));
      var mangX = b.dataset.xoa;
      xacNhan('Xoá ' + gx.tenMuc.toLowerCase() + ' "' + tenX + '" khỏi thiệp?', { tieuDe: 'Xoá ' + gx.tenMuc.toLowerCase(), nutOk: 'Xoá', nguy: true }).then(function (c) {
        if (!c) return;
        var dsX = duLieu[mangX] || [], iX = dsX.indexOf(mx); if (iX < 0) return; // mục đã bị xoá hoặc đã đổi thiệp
        var boX = dsX.splice(iX, 1)[0]; dungForm(); thayDoi();
        baoHoanTac('Đã xoá ' + gx.tenMuc.toLowerCase() + ' "' + tenX + '".', function () { (duLieu[mangX] = duLieu[mangX] || []).splice(iX, 0, boX); dungForm(); thayDoi(); });
      });
    } else if (b.dataset.dich) {
      var dm = duLieu[b.dataset.dich], di = +b.dataset.i, dj = di + (+b.dataset.huong);
      if (!dm || dj < 0 || dj >= dm.length) return;
      dm.splice(dj, 0, dm.splice(di, 1)[0]); dungForm(); thayDoi();
    } else if (b.id === 'nut-chep-link' || b.id === 'nut-chia-se') {
      var url = linkThiep(); if (!url) return;
      var guiLink = function () {
        if (b.id === 'nut-chia-se' && navigator.share) { navigator.share({ title: lay(duLieu, 'chiaSe.tieuDe') || 'Thiệp mời cưới', url: url }).catch(function () {}); return; }
        chepChu(url).then(function () { baoHoanTac('Đã sao chép link thiệp.'); }, function () { $('o-link-gui').select(); baoHoanTac('Không sao chép được, vui lòng chép tay.'); });
      };
      if (!coThayDoi) return guiLink();
      xacNhan('Thiệp có thay đổi chưa lưu, khách mời sẽ chưa thấy các thay đổi này. Nên bấm Lưu thiệp trước khi gửi link.', { tieuDe: 'Thiệp chưa lưu', nutOk: 'Vẫn gửi link', nutHuy: 'Quay lại' })
        .then(function (c) { if (c) guiLink(); });
    } else if (b.dataset.the) {
      dat(duLieu, b.dataset.the, b.dataset.giaTri);
      b.parentNode.querySelectorAll('.the').forEach(function (x) { x.classList.toggle('chon', x === b); x.setAttribute('aria-checked', String(x === b)); });
      thayDoi();
    } else if (b.dataset.boMau) {
      dat(duLieu, b.dataset.boMau, undefined); dungForm(); thayDoi();
    } else if (b.dataset.chonMau) {
      duLieu.mau = b.dataset.chonMau;
      form.querySelectorAll('.o-mau').forEach(function (x) { x.classList.toggle('chon', x === b); }); thayDoi();
    } else if (b.dataset.taiAnh) {
      chonFile('image/*', false).then(function (fs) { if (fs[0]) taiAnhVao(b.dataset.taiAnh, fs[0], b.dataset.tien, b.hasAttribute('data-qr')); });
    } else if (b.dataset.boAnh) {
      datTheoTen(b.dataset.boAnh, undefined); datTheoTen(b.dataset.boAnh.replace(/(^anh\.bia$)|([^.]+$)/, function (a, bia) { return bia ? 'anh.viTriBia' : 'viTri'; }), undefined); dungForm(); thayDoi();
    } else if (b.dataset.boDiem) {
      datTheoTen(b.dataset.boDiem, undefined); dungForm(); thayDoi();
    } else if (b.dataset.album) {
      var ds = lay(duLieu, 'anh.album') || [], i = +b.dataset.i;
      if (b.dataset.album === 'xoa') {
        var boDi = ds.splice(i, 1)[0];
        baoHoanTac('Đã xoá ảnh ' + (i + 1) + '.', function () { var d2 = lay(duLieu, 'anh.album') || []; d2.splice(i, 0, boDi); dat(duLieu, 'anh.album', d2); dungForm(); thayDoi(); });
      } else if (b.dataset.album === 'vi-tri') {
        if (ds.length < 2) return;
        var anhDoi = ds[i];
        hopThoai({ tieuDe: 'Đổi vị trí ảnh ' + (i + 1), nutOk: 'Chuyển', nutHuy: 'Huỷ', nhap: { nhan: 'Vị trí mới (1–' + ds.length + ')', kieu: 'number', min: 1, max: ds.length, giaTri: i ? 1 : ds.length } })
          .then(function (v) {
            var d2 = lay(duLieu, 'anh.album') || [], cu = d2.indexOf(anhDoi), moi = parseInt(v, 10);
            if (v == null || cu < 0 || !(moi >= 1 && moi <= d2.length) || moi === cu + 1) return;
            d2.splice(moi - 1, 0, d2.splice(cu, 1)[0]); dat(duLieu, 'anh.album', d2); dungForm(); thayDoi();
          });
        return;
      } else { var j = b.dataset.album === 'trai' ? i - 1 : i + 1; if (j < 0 || j >= ds.length) return; ds.splice(j, 0, ds.splice(i, 1)[0]); }
      dat(duLieu, 'anh.album', ds); dungForm(); thayDoi();
    } else if (b.dataset.nghe) { e.preventDefault(); ngheThu(b); }
    else if (b.id === 'nut-tai-nhac') taiNhacLen();
    else if (b.id === 'nut-tao-chia-se') taoAnhChiaSe();
  });

  form.addEventListener('click', function (e) { var b = e.target.closest('[data-mo-nhom]'); if (b && laManHep()) moPhan(b.dataset.moNhom); });

  /* bấm ảnh đã tải lên (ảnh bìa, ảnh chia sẻ, mã QR, ảnh chuyện tình, ảnh album) để xem ảnh gốc cỡ lớn */
  var hopXem = null, xemDs = [], xemI = 0, xemTen = '';
  function moXemAnh(ds, i, ten) {
    if (!hopXem) {
      hopXem = document.createElement('dialog'); hopXem.className = 'hop-xem-anh'; hopXem.setAttribute('aria-label', 'Xem ảnh');
      hopXem.innerHTML = '<button type="button" class="xa-dong" data-xa="dong" aria-label="Đóng">×</button>' +
        '<button type="button" class="xa-nut xa-truoc" data-xa="truoc" aria-label="Ảnh trước">‹</button><img alt=""><button type="button" class="xa-nut xa-sau" data-xa="sau" aria-label="Ảnh sau">›</button>' +
        '<div class="xa-chan"><span class="xa-dem"></span><button type="button" class="nut nut-nho" data-xa="doi">Chọn ảnh khác</button><button type="button" class="nut nut-nho" data-xa="xoa">Xoá ảnh này</button></div>';
      document.body.appendChild(hopXem);
      hopXem.addEventListener('click', function (e) {
        var b = e.target.closest('[data-xa]');
        if (!b) { if (e.target === hopXem) hopXem.close(); return; }
        var v = b.dataset.xa;
        if (v === 'dong') hopXem.close();
        else if (v === 'truoc' || v === 'sau') { xemI = (xemI + (v === 'sau' ? 1 : -1) + xemDs.length) % xemDs.length; veXem(); }
        else if (v === 'doi') { hopXem.close(); var t = form.querySelector('[data-tai-anh="' + xemTen + '"]'); if (t) t.click(); }
        else if (v === 'xoa') { hopXem.close(); var x = form.querySelector('[data-album="xoa"][data-i="' + xemI + '"]'); if (x) x.click(); }
      });
      hopXem.addEventListener('keydown', function (e) { if (xemDs.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { xemI = (xemI + (e.key === 'ArrowRight' ? 1 : -1) + xemDs.length) % xemDs.length; veXem(); } });
    }
    xemDs = ds; xemI = i; xemTen = ten || ''; veXem();
    if (!hopXem.open) hopXem.showModal();
  }
  function veXem() {
    hopXem.querySelector('img').src = xemDs[xemI];
    var nhieu = xemDs.length > 1, album = !xemTen;
    hopXem.querySelectorAll('.xa-nut').forEach(function (b) { b.hidden = !nhieu; });
    hopXem.querySelector('.xa-dem').textContent = nhieu ? 'Ảnh ' + (xemI + 1) + ' / ' + xemDs.length : '';
    hopXem.querySelector('[data-xa="doi"]').hidden = album || !form.querySelector('[data-tai-anh="' + xemTen + '"]');
    hopXem.querySelector('[data-xa="xoa"]').hidden = !album;
  }
  form.addEventListener('click', function (e) {
    var xa = e.target.closest('.o-anh .xem-anh');
    if (xa) {
      var o = xa.closest('[data-o-anh]'), ten = o.dataset.oAnh, url = lay(duLieu, ten);
      if (url) moXemAnh([url], 0, ten);
      return;
    }
    var im = e.target.closest('.luoi-album .album-o:not(.album-cho) > img');
    if (im) {
      var ds = lay(duLieu, 'anh.album') || [], i = [].indexOf.call(im.closest('.luoi-album').children, im.parentNode);
      if (ds.length && i >= 0) moXemAnh(ds, i, '');
    }
  });
  $('muc-luc').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return; e.preventDefault(); moPhan(a.getAttribute('href').replace('#phan-', ''), true);
  });
  /* đổi lựa chọn có gắn phần thiệp: khung xem trước cuộn tới phần đó (điện thoại hiện khung xem nhỏ) */
  function khiDoiLuaChon(e) { var o = e.target.closest && e.target.closest('[data-xem]'); if (o) henXemPhan(o.dataset.xem, e); }
  form.addEventListener('focusin', function (e) { if (document.body.dataset.xem === 'nho' && e.target.matches('input:not([type=checkbox]):not([type=color]):not([type=radio]), textarea')) cheDoXem(''); });
  form.addEventListener('click', function (e) { if (e.target.closest('.the, [data-chon-mau], .cong-tac input, [data-bo-mau]')) khiDoiLuaChon(e); });
  form.addEventListener('change', function (e) { if (e.target.matches('input[type=color], input[type=date], input[type=checkbox]')) khiDoiLuaChon(e); });

  form.addEventListener('click', function (e) {
    var o = e.target.closest('.chon-diem'); if (!o) return;
    var im = o.querySelector('img'), r = im.getBoundingClientRect(); if (!r.width) return;
    var x = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100), y = Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 100);
    datTheoTen(o.dataset.chonDiem, x + '% ' + y + '%');
    var d = o.querySelector('.diem'); d.style.left = x + '%'; d.style.top = y + '%';
    var boc = o.closest('details'); if (boc && !boc.querySelector('[data-bo-diem]')) { var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'nut nut-nho'; nb.dataset.boDiem = o.dataset.chonDiem; nb.textContent = 'Dùng mặc định'; boc.appendChild(nb); }
    thayDoi(); if (o.dataset.xem) henXemPhan(o.dataset.xem, e);
  });
  form.addEventListener('keydown', function (e) { // bàn phím: mũi tên dời điểm 5%
    var o = e.target.closest && e.target.closest('.chon-diem'); if (!o || !/^Arrow/.test(e.key)) return;
    e.preventDefault();
    var d = o.querySelector('.diem'), x = parseFloat(d.style.left) || 50, y = parseFloat(d.style.top) || 20;
    if (e.key === 'ArrowLeft') x -= 5; if (e.key === 'ArrowRight') x += 5; if (e.key === 'ArrowUp') y -= 5; if (e.key === 'ArrowDown') y += 5;
    x = Math.max(0, Math.min(100, x)); y = Math.max(0, Math.min(100, y));
    d.style.left = x + '%'; d.style.top = y + '%'; datTheoTen(o.dataset.chonDiem, x + '% ' + y + '%'); thayDoi();
  });

  /* album: bấm hoặc kéo thả */
  form.addEventListener('click', function (e) { if (e.target.closest('#vung-album:not(.du)')) chonFile('image/*', true).then(themVaoAlbum); });
  form.addEventListener('keydown', function (e) { if (e.target.id === 'vung-album' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); chonFile('image/*', true).then(themVaoAlbum); } });
  var vungTha = function (e) { return e.target.closest && e.target.closest('#vung-album, [data-o-anh]'); };
  ['dragenter', 'dragover'].forEach(function (k) { form.addEventListener(k, function (e) { var v = vungTha(e); if (v) { e.preventDefault(); v.classList.add('keo'); } }); });
  form.addEventListener('dragleave', function (e) { var v = vungTha(e); if (v) v.classList.remove('keo'); });
  form.addEventListener('drop', function (e) {
    var v = vungTha(e); if (!v) return;
    e.preventDefault(); v.classList.remove('keo');
    var fs = [].slice.call(e.dataTransfer.files).filter(function (f) { return /^image\//.test(f.type); });
    if (v.id === 'vung-album') return themVaoAlbum(fs);
    var b = v.querySelector('[data-tai-anh]');
    if (fs[0] && b) taiAnhVao(b.dataset.taiAnh, fs[0], b.dataset.tien, b.hasAttribute('data-qr'));
  });

  /* ---------- tải file lên ---------- */
  function chonFile(accept, nhieu) {
    // gắn ô chọn file vào trang: Safari trên iPhone có thể dọn mất ô "lơ lửng" trước khi chọn xong
    return new Promise(function (ok) {
      var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = nhieu;
      i.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
      var xong = function (ds) { ok(ds); setTimeout(function () { i.remove(); }, 0); };
      i.addEventListener('change', function () { xong([].slice.call(i.files || [])); });
      i.addEventListener('cancel', function () { xong([]); });
      document.body.appendChild(i); i.click();
    });
  }
  function canMaThiep() {
    if (!coApi && !ONLINE) { thongBao('Cần chạy npm run dev trên máy để tải ảnh, nhạc lên.'); return false; }
    if (!idHienTai) { thongBao('Hãy tạo thiệp mới trước khi tải ảnh.'); return false; }
    return true;
  }
  function nenAnh(file, canh, png) {
    if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) return Promise.reject(new Error('Chưa hỗ trợ ảnh HEIC. Vui lòng chọn ảnh JPG hoặc PNG.'));
    // đọc ảnh bằng thẻ <img>: chạy trên mọi trình duyệt (kể cả Safari cũ), trình duyệt tự xoay ảnh theo EXIF
    var url = URL.createObjectURL(file);
    return new Promise(function (ok, loi) {
      var im = new Image();
      im.onload = function () { ok(im); }; im.onerror = function () { loi(new Error('doc')); };
      im.src = url;
    }).then(function (im) {
      var w = im.naturalWidth, h = im.naturalHeight;
      var tl = Math.min(1, canh / Math.max(w, h)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * tl)); c.height = Math.max(1, Math.round(h * tl));
      var g = c.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      return new Promise(function (ok, loi) { c.toBlob(function (b) { b ? ok(b) : loi(new Error('nen')); }, png ? 'image/png' : 'image/jpeg', 0.82); });
    }).catch(function (e) { throw new Error(e.message && e.message.indexOf('HEIC') >= 0 ? e.message : 'Không đọc được ảnh ' + file.name + '.'); });
  }
  function guiFile(blob, ten) {
    if (ONLINE) return base64(blob).then(function (b) {
      return thuLai(function () { return goiWeb({ loai: 'taiFile', id: idHienTai, khoa: khoaSua, ten: ten.replace(/\.[^.]+$/, ''), kieu: blob.type || 'image/jpeg', base64: b }); });
    }).then(function (j) { return j.url; });
    return api('/api/tai-len?id=' + encodeURIComponent(idHienTai) + '&ten=' + encodeURIComponent(ten), { method: 'POST', body: blob }).then(function (j) { return j.duongDan; });
  }
  var soAnhDangTai = 0;
  var loiLuu = '', henXongLuu = 0;
  function capNhatNutLuu() {
    var n = $('nut-luu'), bar = $('thanh-luu'); if (!n) return;
    if (bar && bar.classList.contains('xong') && !coThayDoi && !dangLuu) return; // đang hiện "Đã lưu thiệp"
    var dang = soAnhDangTai > 0;
    [n, $('nut-luu-duoi')].forEach(function (b) { if (!b) return; b.disabled = dang || dangLuu; });
    var chu = dang ? 'Đang tải ảnh lên, vui lòng chờ…' : dangLuu ? 'Đang lưu thiệp…' : loiLuu ? 'Chưa lưu được: ' + loiLuu : 'Có thay đổi chưa lưu';
    if ($('chu-luu')) $('chu-luu').textContent = chu;
    if (bar) { bar.classList.remove('xong'); bar.classList.toggle('loi', !!loiLuu && !dangLuu); bar.hidden = !(coThayDoi || dang || dangLuu); }
    var nd = $('nut-luu-duoi'); if (nd && !dangLuu) { nd.hidden = false; nd.textContent = loiLuu ? 'Lưu lại' : 'Lưu thiệp'; }
  }
  function baoDaLuu() { // điện thoại: đầu trang không dính nên báo ngay ở thanh đáy
    var bar = $('thanh-luu'), nd = $('nut-luu-duoi'); if (!bar || coThayDoi) return;
    $('chu-luu').textContent = 'Đã lưu thiệp lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '.';
    bar.classList.remove('loi'); bar.classList.add('xong'); bar.hidden = false; if (nd) nd.hidden = true;
    clearTimeout(henXongLuu); henXongLuu = setTimeout(function () { bar.classList.remove('xong'); capNhatNutLuu(); }, 2400);
  }
  /* bản dùng thử: 1 ảnh bìa, tối đa TOI_DA_THU ảnh album và TOI_DA_THU ảnh chuyện tình yêu (máy chủ cũng chặn) */
  var TOI_DA_THU = 8;
  function laThu() { return ONLINE && typeof goiHienTai !== 'undefined' && goiHienTai && goiHienTai.thu; }
  function soAnhChuyenTinh(boQua) { return (duLieu.chuyenTinhYeu || []).filter(function (c, i) { return c && c.anh && i !== boQua; }).length; }
  /* ảnh đang tải lên: ghi theo đối tượng (không theo số thứ tự) nên thêm, xoá, đổi chỗ cột mốc hoặc dựng lại form
     trong lúc tải vẫn giữ ảnh xem trước + vòng xoay, tải xong ảnh vào đúng cột mốc */
  var anhCho = [], albumCho = [], albumDem = { xong: 0, tong: 0 }, soCho = 0;
  var nenTam = {}; // ảnh trên máy chủ -> ảnh tạm trong máy: hiện bên dưới trong lúc ảnh thật còn đang tải về
  function nenAnhCss(url, duoi) {
    var u = function (x) { return 'url(&quot;' + esc(String(x).replace(/"/g, '')) + '&quot;)'; };
    return 'background-image:' + u(url) + (duoi ? ',' + u(duoi) : '');
  }
  function giuNenTam(duongDan, tam) { // giữ ảnh tạm tới khi ảnh thật tải về xong
    nenTam[duongDan] = tam;
    var im = new Image();
    im.onload = im.onerror = function () { setTimeout(function () { delete nenTam[duongDan]; URL.revokeObjectURL(tam); }, 4000); };
    im.src = duongDan;
  }
  function viTriAnh(ten) {
    var ks = ten.split('.');
    if (/^\d+$/.test(ks[1] || '')) return { muc: (duLieu[ks[0]] || [])[+ks[1]], k: ks.slice(2).join('.') };
    return { muc: duLieu, k: ten };
  }
  function anhDangCho(ten) {
    var v = viTriAnh(ten); if (!v.muc) return null;
    return anhCho.filter(function (c) { return c.muc === v.muc && c.k === v.k; })[0] || null;
  }
  function tenHienTai(c) { // đường dẫn hiện tại của ô ảnh; null nếu cột mốc đã bị xoá hoặc đã mở thiệp khác
    if (c.muc === duLieu) return c.k;
    for (var m in duLieu) if (Array.isArray(duLieu[m])) { var i = duLieu[m].indexOf(c.muc); if (i >= 0) return m + '.' + i + '.' + c.k; }
    return null;
  }
  function taiAnhVao(ten, file, tien, qr) {
    if (!canMaThiep() || anhDangCho(ten)) return;
    var mCt = /^chuyenTinhYeu\.(\d+)\.anh$/.exec(ten);
    var soCtCho = anhCho.filter(function (c) { return c.k === 'anh' && c.muc !== duLieu; }).length;
    if (laThu() && mCt && soAnhChuyenTinh(+mCt[1]) + soCtCho >= TOI_DA_THU) {
      thongBao('Bản dùng thử tải được tối đa ' + TOI_DA_THU + ' ảnh cho chuyện tình yêu. Kích hoạt gói để thêm ảnh.'); return;
    }
    var vt = viTriAnh(ten); if (!vt.muc) return;
    var cho = { muc: vt.muc, k: vt.k, url: URL.createObjectURL(file) };
    anhCho.push(cho); soAnhDangTai++;
    dungForm(); capNhatNutLuu(); // hiện ảnh vừa chọn ngay, phủ vòng xoay trong lúc nén và tải lên
    var bo = function () { anhCho.splice(anhCho.indexOf(cho), 1); soAnhDangTai--; };
    nenAnh(file, qr ? 1000 : 1600, qr).then(function (blob) { return guiFile(blob, tenNgauNhien(tien, qr ? '.png' : '.jpg')); })
      .then(function (duongDan) {
        bo(); var t = tenHienTai(cho);
        if (!t) { URL.revokeObjectURL(cho.url); capNhatNutLuu(); return; }
        giuNenTam(duongDan, cho.url);
        datTheoTen(t, duongDan);
        if (t === 'anh.bia') datTheoTen('anh.viTriBia', undefined); else if (/^chuyenTinhYeu\.\d+\.anh$/.test(t)) datTheoTen(t.replace(/anh$/, 'viTri'), undefined);
        dungForm(); thayDoi();
      })
      .catch(function (e) {
        bo(); URL.revokeObjectURL(cho.url); var t = tenHienTai(cho);
        dungForm(); capNhatNutLuu();
        var tt = t && form.querySelector('[data-o-anh="' + t + '"] .tien-trinh');
        if (tt) { tt.textContent = e.message; tt.classList.add('loi-tai'); } else thongBao(e.message, 'Không tải được ảnh');
      });
  }
  function gioiHanAlbum() { // 0 = không giới hạn
    var g = soAnhGoi(); if (laThu()) return g ? Math.min(g, TOI_DA_THU) : TOI_DA_THU;
    return g;
  }
  function themVaoAlbum(files) {
    if (!files.length || !canMaThiep()) return;
    var toiDa = gioiHanAlbum(), goc = duLieu;
    if (toiDa) {
      var dangCho = albumCho.filter(function (c) { return c.goc === duLieu; }).length;
      var con = toiDa - (lay(duLieu, 'anh.album') || []).length - dangCho, cuoi = laThu() ? ' Kích hoạt gói để thêm ảnh.' : ' Liên hệ cửa hàng để nâng cấp gói.';
      var ten = laThu() ? 'Bản dùng thử' : 'Gói ' + goiHienTai.tenGoi;
      if (con <= 0) { thongBao(ten + ' tải được tối đa ' + toiDa + ' ảnh album.' + cuoi, 'Đã đủ ảnh album'); return; }
      if (files.length > con) { thongBao(ten + ' còn thêm được ' + con + ' ảnh album; chỉ tải ' + con + ' ảnh đầu.' + cuoi, 'Giới hạn ảnh album'); files = files.slice(0, con); }
    }
    // mỗi ảnh hiện ngay trong lưới với vòng xoay; ảnh nào tải xong sáng lên ngay, ghi vào album đúng thứ tự đã chọn
    var lo = files.map(function (f) { var c = { id: ++soCho, f: f, url: URL.createObjectURL(f), goc: goc }; albumCho.push(c); return c; });
    if (!albumCho.some(function (c) { return lo.indexOf(c) < 0; })) albumDem = { xong: 0, tong: 0 };
    albumDem.tong += lo.length; soAnhDangTai++;
    var loi = [], hang = lo.slice(), dangChay = 0, xongDau = false;
    dungForm(); capNhatNutLuu();
    function capDem() { var d = $('dem-album'); if (d && albumCho.length) d.textContent = 'Đang tải ' + albumDem.xong + '/' + albumDem.tong + ' ảnh…'; }
    function ghi() { // ghi các ảnh đã xong ở đầu hàng vào album
      var doi = false;
      while (lo.length && (lo[0].duongDan || lo[0].loi)) {
        var c = lo.shift(); albumCho.splice(albumCho.indexOf(c), 1);
        if (c.duongDan && c.goc === duLieu) { var ds = lay(duLieu, 'anh.album') || []; ds.push(c.duongDan); dat(duLieu, 'anh.album', ds); giuNenTam(c.duongDan, c.url); doi = true; }
        else URL.revokeObjectURL(c.url);
      }
      if (doi) { dungForm(); thayDoi(); }
    }
    function chay(c) {
      dangChay++;
      nenAnh(c.f, 1600, false).then(function (b) { return guiFile(b, tenNgauNhien('album', '.jpg')); })
        .then(function (d) {
          c.duongDan = d;
          var el = form.querySelector('[data-cho="' + c.id + '"]'); if (el) { el.classList.add('xong'); var v = el.querySelector('.vong'); if (v) v.setAttribute('aria-label', 'Đã tải xong'); }
        })
        .catch(function (e) { c.loi = e.message; loi.push(e.message); var el = form.querySelector('[data-cho="' + c.id + '"]'); if (el) el.remove(); })
        .then(function () { dangChay--; xongDau = true; albumDem.xong++; ghi(); capDem(); tiep(); });
    }
    function tiep() {
      // ảnh đầu tải một mình (máy chủ tạo thư mục thiệp lần đầu), sau đó tải song song 3 ảnh
      while (hang.length && dangChay < (xongDau ? 3 : 1)) chay(hang.shift());
      if (!hang.length && !dangChay) {
        soAnhDangTai--; dungForm(); capNhatNutLuu();
        if (loi.length) thongBao(loi.join('\n'), loi.length === 1 ? 'Không tải được 1 ảnh' : 'Không tải được ' + loi.length + ' ảnh');
      }
    }
    tiep();
  }
  function capNhatOAnh(o, v) {
    var x = o.querySelector('.xem-anh'); x.style.backgroundImage = v ? 'url("' + v.replace(/"/g, '') + '")' : ''; x.textContent = v ? '' : 'Chưa có ảnh';
  }

  /* ---------- nhạc ---------- */
  /* nghe thử ngay trong trang: YouTube phát bằng trình phát YouTube nhỏ (hiện ở thanh nghe thử), nhạc tải lên phát bằng Audio.
     Thanh nghe thử nằm ngoài form nên dựng lại form không làm tắt nhạc. */
  var IC_PHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  var IC_DUNG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>';
  var dangNghe = '', amThanh = null, thanhNghe = null;
  function ytIdNhac(u) {
    var m = String(u || '').match(/^https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function dungThanhNghe() {
    if (thanhNghe) return thanhNghe;
    thanhNghe = document.createElement('div'); thanhNghe.className = 'nghe-thu'; thanhNghe.hidden = true; thanhNghe.setAttribute('role', 'region'); thanhNghe.setAttribute('aria-label', 'Nghe thử nhạc');
    thanhNghe.innerHTML = '<div class="nghe-video" id="nghe-video"></div><div class="nghe-chu"><small>Đang nghe thử</small><b id="nghe-ten"></b></div>' +
      '<button type="button" class="nut-nghe dang" id="nghe-dung" aria-label="Dừng nghe thử">' + IC_DUNG + '</button>';
    document.body.appendChild(thanhNghe);
    $('nghe-dung').onclick = dungNghe;
    return thanhNghe;
  }
  function dungNghe() {
    if (amThanh) { amThanh.pause(); amThanh = null; }
    var v = $('nghe-video'); if (v) v.innerHTML = '';
    if (thanhNghe) thanhNghe.hidden = true;
    dangNghe = ''; capNhatNutNghe();
  }
  function capNhatNutNghe() {
    form.querySelectorAll('.nut-nghe[data-nghe]').forEach(function (x) {
      var on = x.dataset.nghe === dangNghe; x.innerHTML = on ? IC_DUNG : IC_PHAT; x.classList.toggle('dang', on);
      x.setAttribute('aria-label', on ? 'Dừng nghe thử' : 'Nghe thử'); x.setAttribute('aria-pressed', String(on));
    });
  }
  function ngheThu(b) {
    var src = b.dataset.nghe;
    if (dangNghe === src) { dungNghe(); return; }
    dungNghe();
    var bar = dungThanhNghe(), bai = dsNhac.filter(function (x) { return x.duongDan === src; })[0];
    $('nghe-ten').textContent = bai ? bai.ten : (b.closest('.bai') ? b.closest('.bai').querySelector('span').firstChild.textContent : 'Nhạc của thiệp');
    var id = ytIdNhac(src), v = $('nghe-video');
    if (id) {
      // tạo khung phát ngay trong lượt bấm để trình duyệt cho phép tự phát
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
      f.title = 'Nghe thử trên YouTube'; f.allow = 'autoplay; encrypted-media'; f.setAttribute('allowfullscreen', '');
      v.appendChild(f); v.hidden = false;
    } else {
      v.hidden = true;
      amThanh = new Audio(src); amThanh.play().catch(function () {});
      amThanh.onended = dungNghe;
    }
    bar.hidden = false; dangNghe = src; capNhatNutNghe();
  }
  function dsYouTube() {
    var ds = Array.isArray(cauHinhSP.nhac) ? cauHinhSP.nhac : (window.CAU_HINH || {}).thuVienYouTube || [];
    return ds.map(function (b) { return { ten: b.ten, duongDan: b.url, yt: true }; });
  }
  function taiDsNhac() {
    if (ONLINE) { dsNhac = dsYouTube().concat([{ ten: 'Nhạc demo (không lời)', duongDan: '/assets/demo/nhac-demo.wav' }]); return Promise.resolve(); }
    if (!coApi) { dsNhac = dsYouTube(); return Promise.resolve(); }
    return api('/api/nhac').then(function (j) { dsNhac = dsYouTube().concat(j.ds); }).catch(function () { dsNhac = dsYouTube(); });
  }
  function taiNhacLen() {
    chonFile('audio/*,.mp3,.m4a,.wav,.ogg', false).then(function (fs) {
      var f = fs[0]; if (!f) return;
      if (f.size > 25e6) return thongBao('File nhạc lớn hơn 25 MB. Hãy dùng file mp3 nhỏ hơn.');
      var tt = $('tien-trinh-nhac'); tt.textContent = 'Đang tải lên…'; dangTai(tt, true);
      var loiNhac = function (s) { dangTai(tt, false); tt.textContent = s; };
      if (ONLINE) {
        if (f.size > 10e6) { loiNhac('Nhạc tối đa 10 MB.'); return; }
        var kieu = /\.m4a$/i.test(f.name) ? 'audio/mp4' : 'audio/mpeg';
        if (!/\.(mp3|m4a)$/i.test(f.name)) { loiNhac('Chỉ nhận file .mp3 hoặc .m4a.'); return; }
        guiFile(new Blob([f], { type: kieu }), 'nhac-' + f.name).then(function (url) { dat(duLieu, 'nhac.src', url); dungForm(); thayDoi(); })
          .catch(function (e) { loiNhac(e.message); });
        return;
      }
      api('/api/nhac?ten=' + encodeURIComponent(f.name), { method: 'POST', body: f })
        .then(function (j) { dat(duLieu, 'nhac.src', j.duongDan); return taiDsNhac(); })
        .then(function () { dungForm(); thayDoi(); })
        .catch(function (e) { loiNhac(e.message); });
    });
  }

  /* ---------- ảnh chia sẻ ---------- */
  function taoAnhChiaSe() {
    var bia = lay(duLieu, 'anh.bia');
    if (!bia) return thongBao('Hãy tải ảnh bìa trước.');
    if (!canMaThiep()) return;
    var img = new Image();
    if (/^https?:/i.test(bia)) img.crossOrigin = 'anonymous';
    img.onload = function () {
      document.fonts.load("600 64px 'Playfair Display'").then(function () {
        var c = document.createElement('canvas'); c.width = 1200; c.height = 630; var g = c.getContext('2d');
        var tl = Math.max(1200 / img.width, 630 / img.height), w = img.width * tl, h = img.height * tl;
        g.drawImage(img, (1200 - w) / 2, Math.min(0, Math.max(630 - h, (630 - h) * 0.35)), w, h);
        var gr = g.createLinearGradient(0, 250, 0, 630); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.62)');
        g.fillStyle = gr; g.fillRect(0, 0, 1200, 630);
        g.textAlign = 'center'; g.fillStyle = '#fff';
        g.font = "600 64px 'Playfair Display', Georgia, serif";
        g.fillText((lay(duLieu, 'chuRe.ten') || '') + ' & ' + (lay(duLieu, 'coDau.ten') || ''), 600, 480, 1100);
        var sk = (duLieu.suKien || []).filter(function (s) { return s.chinh; })[0] || (duLieu.suKien || []).slice(-1)[0], ngay = '';
        if (sk && /^\d{4}-\d{2}-\d{2}/.test(sk.thoiGian || '')) { var m = sk.thoiGian.split('T')[0].split('-'); ngay = ' · ' + m[2] + '.' + m[1] + '.' + m[0]; }
        g.font = "500 28px 'Be Vietnam Pro', sans-serif"; g.fillStyle = '#ffeedd';
        g.fillText('Trân trọng kính mời' + ngay, 600, 545);
        try { c.toBlob(function () {}, 'image/jpeg'); } catch (er) { thongBao('Không tạo được ảnh chia sẻ từ ảnh bìa này. Hãy tải lại ảnh bìa rồi thử lại.'); return; }
        c.toBlob(function (blob) {
          guiFile(blob, tenNgauNhien('chia-se', '.jpg')).then(function (d) {
            dat(duLieu, 'chiaSe.anh', d);
            if (!lay(duLieu, 'chiaSe.tieuDe')) dat(duLieu, 'chiaSe.tieuDe', 'Thiệp mời cưới ' + lay(duLieu, 'chuRe.ten') + ' & ' + lay(duLieu, 'coDau.ten'));
            if (!lay(duLieu, 'chiaSe.moTa')) dat(duLieu, 'chiaSe.moTa', 'Trân trọng kính mời quý khách tới dự lễ thành hôn' + (ngay ? ' ngày' + ngay.replace(' ·', '') : '') + '.');
            dungForm(); thayDoi();
          }).catch(function (e) { thongBao(e.message); });
        }, 'image/jpeg', 0.85);
      });
    };
    img.onerror = function () { thongBao('Không đọc được ảnh bìa.'); };
    img.src = bia;
  }

  /* ---------- xem trước + tự lưu ---------- */
  var henXem, henLuu;
  var xemCho = '', henAnXem = 0;
  function guiXem() {
    var d = apDungTinhNangXem(JSON.parse(JSON.stringify(duLieu))); d.id = idHienTai || 'xem-truoc';
    var x = xemCho; xemCho = '';
    try { iframe.contentWindow.postMessage({ loai: 'thiep', duLieu: d, moThiep: x === 'bia' ? false : !$('xem-bia').checked }, location.origin); } catch (e) {}
    if (x) setTimeout(function () { cuonXemToi(x); }, 160);
  }
  function cheDoXem(k) { if (k) document.body.dataset.xem = k; else delete document.body.dataset.xem; }
  function henXemPhan(x, e) {
    xemCho = x;
    if (laManHep() && document.body.dataset.xem !== 'day') {
      document.body.classList.toggle('xem-nho-trai', !!(e && e.clientX > window.innerWidth / 2)); // chạm bên phải thì khung sang trái
      cheDoXem('nho'); clearTimeout(henAnXem);
      henAnXem = setTimeout(function () { if (document.body.dataset.xem === 'nho') cheDoXem(''); }, 5000);
    }
    clearTimeout(henXem); henXem = setTimeout(guiXem, 220);
  }
  function cuonXemToi(x) { // cùng nguồn nên đọc được trang trong khung xem trước
    var w = iframe.contentWindow, d; try { d = w.document; } catch (e) { return; }
    if (!d || !d.body) return;
    var toi = function (el, tre) { if (el) w.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + w.scrollY - (tre || 24)), behavior: 'smooth' }); };
    if (x === 'bia') { w.scrollTo(0, 0); setTimeout(function () { var n = d.getElementById('nut-mo'); if (n) n.click(); }, 1100); return; }
    if (x === 'dau') { w.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (x === 'cuon') { w.scrollTo(0, 0); setTimeout(function () { toi(d.querySelector('.phan.loi-moi') || d.querySelector('.phan'), 40); }, 300); return; }
    toi(d.querySelector(x === 'lich' ? '.lich' : '.phan.' + x));
  }
  function apDungTinhNangXem(d) { // giống máy chủ: phần gói không có thì khách mời không thấy
    var tn = tinhNangGoi(); if (!tn) return d;
    if (d.anh && Array.isArray(d.anh.album)) { if (!tn.album) d.anh.album = []; else if (tn.soAnh) d.anh.album = d.anh.album.slice(0, tn.soAnh); }
    if (!tn.chuyenTinh) d.chuyenTinhYeu = [];
    if (!tn.rsvp) d.rsvp = { bat: false };
    if (!tn.luuBut) d.luuBut = { bat: false };
    if (!tn.mungCuoi) { d.mungCuoi = []; delete d.loiMungCuoi; }
    if (!tn.nhac) delete d.nhac;
    if (!tn.tuyChinh && d.giaoDien) { delete d.giaoDien.mauNhan; delete d.giaoDien.fontTen; delete d.giaoDien.fontChu; }
    return d;
  }
  function capNhatTomTat() {
    form.querySelectorAll('[data-mo-nhom]').forEach(function (b) {
      var g = SCHEMA.filter(function (x) { return x.ma === b.dataset.moNhom; })[0], o = b.querySelector('.tom-tat');
      if (g && o && !b.closest('.bi-khoa-goi')) o.textContent = tomTat(g);
    });
  }
  /* cham = đang gõ chữ: khung xem trước chờ 3 giây sau lần gõ cuối mới vẽ lại, tránh nháy liên tục */
  var TRE_GO = 3000;
  function laOGo(el) { return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|tel|url|number)$/.test(el.type) && !el.readOnly)); }
  function thayDoi(cham) {
    capNhatTomTat();
    clearTimeout(henXem); henXem = setTimeout(guiXem, cham === true ? TRE_GO : 200);
    if ((!coApi && !ONLINE) || !idHienTai) return;
    if (ONLINE) { // trực tuyến: bấm nút Lưu thiệp; giữ bản nháp trong máy phòng khi đóng tab
      coThayDoi = true; trangThai('Chưa lưu'); capNhatNutLuu();
      try { localStorage.setItem('nhap:' + idHienTai, JSON.stringify({ t: Date.now(), d: duLieu })); } catch (e) {}
      return;
    }
    trangThai('Đang chờ lưu…');
    clearTimeout(henLuu); henLuu = setTimeout(luu, 800);
  }
  var coThayDoi = false;
  var dangLuu = false, canLuuLai = false;
  function luu() {
    if (dangLuu) { canLuuLai = true; return Promise.resolve(); } // không gửi chồng: lưu tiếp sau khi lần này xong
    dangLuu = true; canLuuLai = false;
    var d = JSON.parse(JSON.stringify(duLieu)); d.id = idHienTai;
    var gui = ONLINE
      ? thuLai(function () { return goiWeb({ loai: 'luuThiep', id: idHienTai, khoa: khoaSua, duLieu: d }); }, function () { trangThai('Đang thử lưu lại…'); })
      : api('/api/thiep/' + idHienTai, { method: 'PUT', body: JSON.stringify(d) });
    var nutL = [$('nut-luu'), $('nut-luu-duoi')].filter(Boolean), daGui = JSON.stringify(d);
    if (ONLINE) { loiLuu = ''; trangThai('Đang lưu…'); capNhatNutLuu(); nutL.forEach(function (b) { dangTai(b, true); }); }
    return gui.then(function () {
        trangThai('Đã lưu lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
        // chỉ coi là đã lưu hết nếu không có thay đổi mới trong lúc đang gửi
        var hienTai = JSON.parse(JSON.stringify(duLieu)); hienTai.id = idHienTai;
        if (JSON.stringify(hienTai) === daGui) { coThayDoi = false; try { localStorage.removeItem('nhap:' + idHienTai); } catch (e) {} }
        setTimeout(xemCanhBao, 900);
        if (ONLINE && !daLuuLanDau) { daLuuLanDau = true; setTimeout(function () { hoiTuDong('danh-gia'); }, 1500); }
      })
      .catch(function (e) { loiLuu = e.message; trangThai('Chưa lưu được: ' + e.message, true); })
      .then(function () {
        dangLuu = false; nutL.forEach(function (b) { dangTai(b, false); }); capNhatNutLuu();
        if (ONLINE && !loiLuu && !coThayDoi) baoDaLuu();
        if (canLuuLai) { trangThai('Đang chờ lưu…'); luu(); }
      });
  }
  function xemCanhBao() {
    if (ONLINE) return;
    api('/api/thong-tin').then(function (j) {
      var ds = (j.canhBao || []).filter(function (c) { return c.indexOf(idHienTai + '.json:') === 0; });
      var ul = $('canh-bao'); ul.hidden = !ds.length;
      ul.innerHTML = ds.map(function (c) { return '<li>' + esc(c.replace(idHienTai + '.json: ', '')) + '</li>'; }).join('');
      $('link-dt').innerHTML = j.ip && j.ip[0] ? 'Điện thoại cùng Wi‑Fi: <a href="http://' + j.ip[0] + ':' + j.port + '/t/' + idHienTai + '/" target="_blank" rel="noopener">' + j.ip[0] + ':' + j.port + '/t/' + esc(idHienTai) + '/</a>' : '';
    }).catch(function () {});
  }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.loai === 'san-sang') guiXem(); });
  $('xem-bia').addEventListener('change', guiXem);

  /* ---------- danh sách thiệp ---------- */
  function taiDs(chonId) {
    return api('/api/thiep').then(function (j) {
      var s = $('chon-thiep');
      s.innerHTML = j.ds.map(function (t) {
        var ngay = (t.ngay || '').slice(0, 10).split('-').reverse().join('/');
        return '<option value="' + t.id + '">' + esc(t.loi ? t.id + ' (lỗi JSON)' : (t.chuRe || '?') + ' & ' + (t.coDau || '?') + (ngay ? ' — ' + ngay : '') + ' · ' + t.id) + '</option>';
      }).join('');
      if (chonId) s.value = chonId;
      return j.ds;
    });
  }
  function moThiep(id) {
    return api('/api/thiep/' + encodeURIComponent(id)).then(function (j) {
      idHienTai = id; duLieu = j.duLieu; delete duLieu.id;
      try { localStorage.setItem('quan-tri:id', id); } catch (e) {}
      history.replaceState(null, '', '?id=' + encodeURIComponent(id));
      $('chon-thiep').value = id; $('mo-thiep').href = '/t/' + id + '/';
      dungForm(); guiXem(); trangThai('Đã mở ' + id); xemCanhBao();
    }).catch(function (e) { trangThai(e.message, true); });
  }
  $('chon-thiep').addEventListener('change', function () { clearTimeout(henLuu); (henLuu ? luu() : Promise.resolve()).then(function () { moThiep($('chon-thiep').value); }); });

  /* ---------- thiệp mới / nhân bản ---------- */
  var hop = $('hop-moi'), fm = $('form-moi'), mauMoi = 'song-hy', nhanBan = null;
  function moHopMoi(tuThiep) {
    nhanBan = tuThiep || null; fm.reset(); $('loi-moi').textContent = '';
    fm.querySelector('h2').textContent = tuThiep ? 'Nhân bản thiệp' : 'Thiệp mới';
    $('nut-tao').textContent = tuThiep ? 'Tạo bản sao' : 'Tạo thiệp';
    if (tuThiep) { fm.chuRe.value = lay(tuThiep, 'chuRe.ten') || ''; fm.coDau.value = lay(tuThiep, 'coDau.ten') || ''; mauMoi = tuThiep.mau || 'song-hy'; }
    if (cauHinhSP.mauAn.indexOf(mauMoi) >= 0) mauMoi = mauMacDinh();
    $('moi-mau').innerHTML = dsMauHien().map(function (m) {
      return '<button type="button" class="o-mau' + (m.id === mauMoi ? ' chon' : '') + '" data-mau-moi="' + m.id + '"><img src="/assets/mau/' + m.id + '-bia.jpg" alt="">' + esc(m.ten) + '</button>';
    }).join('');
    fm.id.dataset.sua = ''; goiYMa(); hop.showModal(); fm.chuRe.focus();
  }
  function goiYMa() { if (fm.id.dataset.sua) return; var s = khongDau(fm.chuRe.value + ' ' + fm.coDau.value); fm.id.value = s ? s + '-' + String(Math.floor(1000 + Math.random() * 9000)) : ''; }
  fm.chuRe.addEventListener('input', goiYMa); fm.coDau.addEventListener('input', goiYMa);
  fm.id.addEventListener('input', function () { fm.id.dataset.sua = '1'; });
  $('moi-mau').addEventListener('click', function (e) {
    var b = e.target.closest('[data-mau-moi]'); if (!b) return;
    mauMoi = b.dataset.mauMoi; $('moi-mau').querySelectorAll('.o-mau').forEach(function (x) { x.classList.toggle('chon', x === b); });
  });
  fm.addEventListener('submit', function (e) {
    if (e.submitter && e.submitter.value === 'huy') return;
    e.preventDefault();
    if (!fm.reportValidity()) return;
    var id = fm.id.value.trim();
    (nhanBan ? Promise.resolve(JSON.parse(JSON.stringify(nhanBan))) : fetch('/assets/demo/thiep-demo.json').then(function (r) { return r.json(); }).then(mauTrong))
      .then(function (d) {
        d.id = id; d.mau = mauMoi; d.chuRe = d.chuRe || {}; d.coDau = d.coDau || {};
        d.chuRe.ten = fm.chuRe.value.trim(); d.coDau.ten = fm.coDau.value.trim();
        if (nhanBan) delete d.chiaSe;
        return api('/api/thiep/' + id + '?moi=1', { method: 'PUT', body: JSON.stringify(d) });
      })
      .then(function () { hop.close(); return taiDs(id); }).then(function () { return moThiep(id); })
      .catch(function (err) { $('loi-moi').textContent = err.message; });
  });
  function mauTrong(demo) { // giữ bố cục, bỏ dữ liệu cá nhân của thiệp demo
    return {
      mau: 'song-hy', tieuDeBia: demo.tieuDeBia, tieuDeDau: demo.tieuDeDau,
      chuRe: { thuTu: 'Trưởng nam' }, coDau: { thuTu: 'Trưởng nữ' }, nhaTrai: {}, nhaGai: {},
      cauBaoTin: demo.cauBaoTin, loiMoi: demo.loiMoi, loiCamOn: demo.loiCamOn,
      suKien: [{ ten: 'Lễ Vu Quy', thoiGian: '', diaDiem: 'Tư gia nhà gái', diaChi: '' },
        { ten: 'Lễ Thành Hôn', thoiGian: '', diaDiem: 'Tư gia nhà trai', diaChi: '' },
        { ten: 'Tiệc cưới', thoiGian: '', diaDiem: '', diaChi: '', chinh: true }],
      anh: {}, nhac: { src: demo.nhac && demo.nhac.src, tuPhat: true }, chuyenTinhYeu: [],
      rsvp: { bat: true }, luuBut: { bat: true }, loiMungCuoi: demo.loiMungCuoi,
      mungCuoi: [{ ben: 'Mừng cưới chú rể' }, { ben: 'Mừng cưới cô dâu' }]
    };
  }
  $('nut-moi').onclick = function () { if (!coApi) return thongBao('Cần chạy npm run dev trên máy để tạo thiệp.'); moHopMoi(null); };
  $('nut-nhan-ban').onclick = function () { if (!coApi || !idHienTai) return; moHopMoi(duLieu); };

  /* ---------- file JSON ---------- */
  $('nut-tai-json').onclick = function () {
    var d = JSON.parse(JSON.stringify(duLieu)); d.id = idHienTai || khongDau(lay(d, 'chuRe.ten') + ' ' + lay(d, 'coDau.ten')) || 'thiep';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2) + '\n'], { type: 'application/json' }));
    a.download = d.id + '.json'; a.click();
  };
  $('nut-mo-json').onclick = function () { $('file-json').click(); };
  $('file-json').onchange = function () {
    var f = this.files[0]; this.value = ''; if (!f) return;
    f.text().then(function (t) {
      var d = JSON.parse(t);
      var hoi = (coApi || ONLINE) && idHienTai ? xacNhan('Nội dung thiệp hiện tại sẽ được thay bằng nội dung trong file ' + f.name + '.', { tieuDe: 'Mở file thiệp', nutOk: 'Thay nội dung' }) : Promise.resolve(true);
      return hoi.then(function (c) { if (!c) return; duLieu = d; delete duLieu.id; dungForm(); thayDoi(); });
    }).catch(function () { thongBao('File không đúng định dạng JSON.'); });
  };

  /* ---------- giao diện ---------- */
  /* điện thoại: nút nổi "Xem trước" mở khung xem toàn màn hình; khung xem nhỏ hiện khi đổi lựa chọn */
  var nutXem = document.createElement('button');
  nutXem.type = 'button'; nutXem.className = 'nut-xem-noi'; nutXem.id = 'nut-xem-noi';
  nutXem.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Xem trước';
  document.body.appendChild(nutXem);
  nutXem.onclick = function () { clearTimeout(henAnXem); cheDoXem('day'); guiXem(); };
  [['dong-xem', ''], ['an-xem', ''], ['phong-xem', 'day']].forEach(function (x) { var b = $(x[0]); if (b) b.onclick = function () { clearTimeout(henAnXem); cheDoXem(x[1]); }; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.dataset.xem && !document.querySelector('dialog[open]')) cheDoXem(''); });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', function (m) { if (m.matches) cheDoXem(''); dungForm(); });
  document.addEventListener('click', function (e) { var m = document.querySelector('.them[open]'); if (m && !m.contains(e.target)) m.removeAttribute('open'); });
  window.addEventListener('beforeunload', function (e) {
    var tt = $('trang-thai').textContent;
    if (ONLINE) { if (coThayDoi || dangLuu || soAnhDangTai > 0) { e.preventDefault(); e.returnValue = ''; } return; }
    if ((henLuu && tt === 'Đang chờ lưu…') || dangLuu || tt === 'Đang thử lưu lại…') { if (!dangLuu) luu(); e.preventDefault(); }
  });
  ['nut-luu', 'nut-luu-duoi'].forEach(function (id) { var b = $(id); if (b) b.onclick = function () { if (idHienTai && !dangLuu && soAnhDangTai === 0) luu(); }; });
  document.addEventListener('keydown', function (e) {
    if (ONLINE && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (idHienTai && !dangLuu && soAnhDangTai === 0) luu(); }
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ds) {
      ds.forEach(function (x) { if (x.isIntersecting) $('muc-luc').querySelectorAll('a').forEach(function (a) { a.classList.toggle('dang', a.getAttribute('href') === '#' + x.target.id); }); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    new MutationObserver(function () { form.querySelectorAll('fieldset').forEach(function (f) { io.observe(f); }); }).observe(form, { childList: true });
  }

  /* ---------- gói, dùng thử, kích hoạt, đánh giá (trang /tao-thiep/) ---------- */
  var goiHienTai = null, daLuuLanDau = false;
  function ngayVN(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function soNgayCon(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return null;
    return Math.max(0, Math.ceil((new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59) - new Date()) / 864e5) - 1);
  }
  function luuDem(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function veGoi() {
    var g = goiHienTai, bao = $('bao-goi'), nhan = $('nhan-goi');
    if (!bao) return;
    if (!g) { bao.hidden = true; nhan.hidden = true; return; }
    nhan.hidden = false; nhan.textContent = g.thu ? 'Bản dùng thử' : 'Gói ' + g.tenGoi; nhan.classList.toggle('thu', !!g.thu);
    bao.hidden = !g.thu; bao.classList.toggle('het-han', !!g.hetHanThu);
    if (!g.thu) return;
    var con = soNgayCon(g.hanThu);
    $('bao-goi-chu').innerHTML = g.hetHanThu
      ? '<b>Bản dùng thử đã hết hạn ngày ' + esc(ngayVN(g.hanThu)) + '.</b> Khách mời không mở được thiệp, ảnh và nhạc tạm ẩn.<span class="goi-chi-tiet"> Kích hoạt gói để tiếp tục sử dụng; nội dung, ảnh và nhạc vẫn được giữ nguyên và hiện lại ngay.</span>'
      : '<b>Bản dùng thử, ' + (con > 0 ? 'còn ' + con + ' ngày' : 'hết hạn trong hôm nay') + '</b><span class="goi-ngay"> (đến hết ngày ' + esc(ngayVN(g.hanThu)) + ').</span>' +
        '<span class="goi-chi-tiet"> Link thiệp có dải "Bản xem thử". Hết hạn dùng thử thì khách mời không mở được thiệp, ảnh và nhạc tạm ẩn.</span>';
  }
  // hộp kích hoạt gói
  var hk = $('hop-kich-hoat'), fk = $('form-kich-hoat');
  function moKichHoat() {
    if (!idHienTai || !hk) return;
    fk.reset(); $('loi-kich-hoat').textContent = ''; $('kh-xong').hidden = true; $('tab-kh').hidden = true; $('kh-tt').hidden = true; $('kh-nhap').hidden = false;
    hk.showModal();
    var batDau = function () {
      if (cauHinhTT && cauHinhTT.bat) { $('tab-kh').hidden = false; veGoiTT(); chonTabKH('tt'); if (donTT) hienDonTT(donTT); else { $('tt-chon').hidden = false; $('tt-qr').hidden = true; } }
      else fk.ma.focus();
    };
    if (cauHinhTT) return batDau();
    docWeb('action=cauHinhTT').then(function (j) { cauHinhTT = j; }).catch(function () { cauHinhTT = { bat: false }; }).then(batDau);
  }
  /* thanh toán online trong hộp kích hoạt: chọn gói → mã QR VietQR → hỏi trạng thái mỗi 5 giây → kích hoạt tự động */
  var cauHinhTT = null, donTT = null, henTT = 0, goiTT = 'nang-cao', demTT = 0;
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function veHanTT() { // đếm ngược thời hạn mã QR
    var el = $('tt-han'); if (!donTT || !donTT.hetHanMs || !el) return;
    var con = donTT.hetHanMs - Date.now(), luc = new Date(donTT.hetHanMs);
    if (con <= 0) {
      clearInterval(demTT); dungHoiTT(); el.classList.add('het');
      el.textContent = 'Mã thanh toán đã hết hạn. Bấm Đổi gói để tạo mã mới.'; $('tt-cho').hidden = true; return;
    }
    var gio = Math.floor(con / 3600e3), phut = Math.floor(con % 3600e3 / 60e3), giay = Math.floor(con % 60e3 / 1e3);
    el.classList.remove('het');
    el.innerHTML = 'Mã còn hiệu lực <b>' + hai(gio) + ':' + hai(phut) + ':' + hai(giay) + '</b>' +
      '<small>Hết hạn lúc ' + hai(luc.getHours()) + ':' + hai(luc.getMinutes()) + ' ngày ' + hai(luc.getDate()) + '/' + hai(luc.getMonth() + 1) + '/' + luc.getFullYear() + '</small>';
  }
  function tienVN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
  function chonTabKH(t) {
    $('tab-kh').querySelectorAll('[data-kh]').forEach(function (b) { b.classList.toggle('dang', b.dataset.kh === t); });
    $('kh-tt').hidden = t !== 'tt'; $('kh-nhap').hidden = t !== 'ma';
  }
  function veGoiTT() {
    var THANG = (cauHinhTT && cauHinhTT.thang) || {}, gia = cauHinhTT.gia || {};
    var ban = [['co-ban', 'Cơ Bản'], ['nang-cao', 'Nâng Cao'], ['cao-cap', 'Cao Cấp']].filter(function (g) { return gia[g[0]] > 0; });
    if (ban.length && !(gia[goiTT] > 0)) goiTT = ban[ban.length - 1][0]; // gói chọn sẵn không còn bán thì chọn gói đang bán
    $('tt-goi').innerHTML = ban.map(function (g) {
      return '<label class="tt-the"><input type="radio" name="tt-goi" value="' + g[0] + '"' + (g[0] === goiTT ? ' checked' : '') + '><span><b>' + g[1] + '</b><em>' + tienVN(gia[g[0]]) + '</em>' +
        (THANG[g[0]] ? '<small>Lưu trữ ' + THANG[g[0]] + ' tháng</small>' : '') + '</span></label>';
    }).join('');
  }
  function dungHoiTT() { clearTimeout(henTT); henTT = 0; }
  function dungDemTT() { clearInterval(demTT); demTT = 0; }
  function hienDonTT(d) {
    donTT = d; $('tt-chon').hidden = true; $('tt-qr').hidden = false;
    $('tt-anh-qr').src = d.qr; $('tt-so-tien').textContent = tienVN(d.soTien) + ' · gói ' + d.tenGoi; $('tt-noi-dung').textContent = d.noiDung;
    $('tt-ngan-hang').textContent = d.nganHang; $('tt-stk').textContent = d.stk; $('tt-chu').textContent = d.chuTk;
    $('tt-cho').hidden = false;
    clearInterval(demTT); veHanTT(); demTT = setInterval(veHanTT, 1000);
    hoiTT();
  }
  function hoiTT() {
    dungHoiTT();
    if (!donTT || !hk.open) return;
    henTT = setTimeout(function () {
      docWeb('action=donTT&id=' + encodeURIComponent(idHienTai) + '&khoa=' + encodeURIComponent(khoaSua) + '&ma=' + encodeURIComponent(donTT.maDon))
        .then(function (j) {
          if (j.trangThai === 'da-tra') return xongKichHoat({ goi: j.goiThiep, tenGoi: j.tenGoiThiep, han: '', coSheet: false }, true);
          if (j.trangThai === 'het-han') { $('tt-cho').textContent = 'Mã thanh toán đã hết hạn. Bấm Đổi gói để tạo mã mới.'; return; }
          if (j.trangThai === 'thieu') { $('tt-cho').textContent = 'Đã nhận tiền nhưng chưa đủ số tiền của gói. Cửa hàng sẽ liên hệ để hỗ trợ.'; return; }
          if (j.trangThai === 'da-tra-chua-kich-hoat') { $('tt-cho').textContent = 'Đã nhận tiền. Cửa hàng đang kích hoạt gói và sẽ liên hệ nếu cần.'; return; }
          hoiTT();
        })
        .catch(function () { hoiTT(); });
    }, 5000);
  }
  function xongKichHoat(j, quaTT) {
    dungHoiTT(); dungDemTT(); donTT = null;
    goiHienTai = { goi: j.goi, thu: false, tenGoi: j.tenGoi, hanThu: '', hetHanThu: false, tinhNang: j.tinhNang || null }; veGoi(); dungForm(); thayDoi();
    $('kh-xong-chu').innerHTML = (quaTT ? 'Đã nhận thanh toán. ' : '') + 'Đã kích hoạt <b>gói ' + esc(j.tenGoi) + '</b>' + (j.han ? ', lưu trữ thiệp đến hết ngày ' + esc(ngayVN(j.han)) : '') +
      '. Link thiệp đã gỡ dải "Bản xem thử", link mời theo tên khách dùng được ngay.' +
      (j.coSheet || quaTT ? ' Google Sheet xác nhận tham dự và lời chúc được chia sẻ vào Gmail của bạn.' : '');
    $('tab-kh').hidden = true; $('kh-tt').hidden = true; $('kh-nhap').hidden = true; $('kh-xong').hidden = false;
    trangThai('Đã kích hoạt gói ' + j.tenGoi);
  }
  if (hk) {
    hk.addEventListener('close', function () { dungHoiTT(); dungDemTT(); });
    $('tab-kh').querySelectorAll('[data-kh]').forEach(function (b) { b.onclick = function () { chonTabKH(b.dataset.kh); }; });
    $('tt-goi').addEventListener('change', function (e) { goiTT = e.target.value; });
    $('nut-doi-goi').onclick = function () { dungHoiTT(); dungDemTT(); donTT = null; $('tt-qr').hidden = true; $('tt-chon').hidden = false; };
    hk.querySelectorAll('[data-chep]').forEach(function (b) {
      b.onclick = function () { var t = $(b.dataset.chep).textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Đã chép'; setTimeout(function () { b.textContent = 'Chép'; }, 1500); }, function () {}); };
    });
    $('nut-tao-don').onclick = function () {
      var nut = this; nut.disabled = true; dangTai(nut, true); $('loi-tt').textContent = '';
      goiWeb({ loai: 'taoDonTT', id: idHienTai, khoa: khoaSua, goi: goiTT })
        .then(hienDonTT)
        .catch(function (er) { $('loi-tt').textContent = er.message; })
        .then(function () { nut.disabled = false; dangTai(nut, false); });
    };
  }
  if (hk) {
    $('nut-kich-hoat').onclick = moKichHoat;
    hk.querySelectorAll('[data-dong]').forEach(function (b) { b.onclick = function () { hk.close(); }; });
    fk.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('kh-nhap').hidden || !kiemTraForm(fk)) return;
      var nut = $('kh-nhap').querySelector('.nut-chinh'); nut.disabled = true; dangTai(nut, true); $('loi-kich-hoat').textContent = '';
      goiWeb({ loai: 'kichHoat', id: idHienTai, khoa: khoaSua, ma: fk.ma.value.trim() })
        .then(function (j) { xongKichHoat(j, false); })
        .catch(function (er) { $('loi-kich-hoat').textContent = er.message; })
        .then(function () { nut.disabled = false; dangTai(nut, false); });
    });
  }
  // hộp đánh giá / góp ý / lý do chưa mua
  var CAN_CAI = ['Thêm mẫu thiệp', 'Dễ sử dụng hơn', 'Tải ảnh nhanh hơn', 'Thêm nhạc', 'Xem trên điện thoại', 'Giá'];
  var DG = {
    'danh-gia': { td: 'Đánh giá trang tạo thiệp', moTa: 'Bạn thấy trải nghiệm tạo thiệp thế nào? Ý kiến của bạn giúp cửa hàng cải thiện sản phẩm.', sao: true,
      thich: ['Mẫu thiệp đẹp', 'Dễ sử dụng', 'Xem tốt trên điện thoại', 'Nhạc và hiệu ứng', 'Âm lịch, bản đồ', 'Xác nhận tham dự'], canCai: CAN_CAI, tdCanCai: 'Cần cải thiện',
      nhan: 'Góp ý thêm', boQua: 'Để sau' },
    'gop-y': { td: 'Góp ý cho cửa hàng', moTa: 'Gửi góp ý, báo lỗi hoặc đề xuất tính năng. Số sao không bắt buộc.', sao: true, thich: [], canCai: CAN_CAI, tdCanCai: 'Chủ đề',
      nhan: 'Nội dung góp ý', boQua: 'Huỷ' },
    'ly-do': { td: 'Bản dùng thử đã hết hạn', moTa: 'Bạn chưa mua gói vì lý do nào? Câu trả lời giúp cửa hàng cải thiện sản phẩm và giá.', sao: false, thich: [],
      canCai: ['Giá cao', 'Chưa cần, sẽ mua sau', 'Thiếu tính năng cần dùng', 'Mẫu thiệp chưa ưng ý', 'Khó sử dụng', 'Chỉ xem thử'], tdCanCai: 'Lý do',
      nhan: 'Ý kiến khác', boQua: 'Bỏ qua' }
  };
  var CHU_SAO = ['', 'Rất không hài lòng', 'Không hài lòng', 'Bình thường', 'Hài lòng', 'Rất hài lòng'];
  var hd = $('hop-danh-gia'), fd = $('form-danh-gia'), kieuDg = 'danh-gia', saoDg = 0;
  function veSao(n) {
    saoDg = n;
    $('dg-sao').querySelectorAll('[data-sao]').forEach(function (b) { var on = +b.dataset.sao <= n; b.classList.toggle('bat', on); b.setAttribute('aria-checked', +b.dataset.sao === n ? 'true' : 'false'); });
    $('dg-sao-chu').textContent = CHU_SAO[n] || '';
  }
  function veThe(nhom, ds) {
    nhom.hidden = !ds.length;
    nhom.querySelector('.dg-the').innerHTML = ds.map(function (t) { return '<label class="the-chon"><input type="checkbox" value="' + esc(t) + '"><span>' + esc(t) + '</span></label>'; }).join('');
  }
  function moDanhGia(kieu) {
    if (!hd || !idHienTai) return;
    var c = DG[kieu]; kieuDg = kieu;
    fd.reset(); veSao(0); $('loi-danh-gia').textContent = '';
    $('dg-nhap').hidden = false; $('dg-xong').hidden = true;
    $('td-danh-gia').textContent = c.td; $('dg-mo-ta').textContent = c.moTa; $('dg-sao').hidden = !c.sao;
    veThe($('dg-thich'), c.thich); veThe($('dg-can-cai'), c.canCai); $('dg-can-cai').querySelector('legend').textContent = c.tdCanCai;
    $('dg-nhan-noi-dung').textContent = c.nhan; $('dg-bo-qua').textContent = c.boQua;
    hd.showModal();
  }
  function hoiTuDong(kieu) { // tự hỏi một lần cho mỗi thiệp, không chen khi đang mở hộp thoại khác
    var k = kieu + '-hoi:' + idHienTai;
    if (!idHienTai || luuDem(k) || document.querySelector('dialog[open]')) return;
    luuDem(k, String(Date.now())); moDanhGia(kieu);
  }
  if (hd) {
    $('dg-sao').addEventListener('click', function (e) { var b = e.target.closest('[data-sao]'); if (b) veSao(+b.dataset.sao); });
    $('dg-sao').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); veSao(Math.max(1, Math.min(5, saoDg + (e.key === 'ArrowRight' ? 1 : -1))));
      $('dg-sao').querySelector('[data-sao="' + saoDg + '"]').focus();
    });
    hd.querySelectorAll('[data-dong]').forEach(function (b) { b.onclick = function () { hd.close(); }; });
    $('nut-gop-y').onclick = function () { moDanhGia('gop-y'); };
    fd.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('dg-nhap').hidden) return;
      var chon = function (id) { return [].map.call($(id).querySelectorAll('input:checked'), function (i) { return i.value; }); };
      var goi = { loai: 'danhGia', id: idHienTai, khoa: khoaSua, kieu: kieuDg, sao: saoDg, thich: chon('dg-thich'), canCai: chon('dg-can-cai'), noiDung: fd.noiDung.value.trim() };
      if (!goi.sao && !goi.thich.length && !goi.canCai.length && !goi.noiDung) {
        $('loi-danh-gia').textContent = DG[kieuDg].sao ? 'Vui lòng chọn số sao hoặc nhập nội dung.' : 'Vui lòng chọn lý do hoặc nhập ý kiến.'; return;
      }
      var nut = $('dg-nhap').querySelector('.nut-chinh'); nut.disabled = true; dangTai(nut, true); $('loi-danh-gia').textContent = '';
      goiWeb(goi)
        .then(function () { luuDem(kieuDg + '-hoi:' + idHienTai, 'da-gui'); $('dg-nhap').hidden = true; $('dg-xong').hidden = false; })
        .catch(function (er) { $('loi-danh-gia').textContent = er.message; })
        .then(function () { nut.disabled = false; dangTai(nut, false); });
    });
  }

  /* ---------- khởi động ---------- */
  if (ONLINE) { khoiDongOnline(); return; }
  api('/api/thong-tin').then(function () { coApi = true; }).catch(function () { coApi = false; })
    .then(function () {
      $('bao-khong-api').hidden = coApi;
      ['nut-moi', 'nut-nhan-ban'].forEach(function (id) { $(id).disabled = !coApi; });
      if (!coApi) {
        $('chon-thiep').closest('label').hidden = true;
        return fetch('/assets/demo/thiep-demo.json').then(function (r) { return r.json(); }).then(function (d) { duLieu = d; delete duLieu.id; dungForm(); guiXem(); });
      }
      return taiDsNhac().then(function () { return taiDs(); }).then(function (ds) {
        var muon = new URLSearchParams(location.search).get('id'), cu = null;
        try { cu = localStorage.getItem('quan-tri:id'); } catch (e) {}
        var co = function (id) { return id && ds.some(function (t) { return t.id === id; }); };
        var id = co(muon) ? muon : co(cu) ? cu : (ds[0] && ds[0].id);
        if (id) return moThiep(id);
        moHopMoi(null);
      });
    });
  function khoiDongOnline() {
    var qs = new URLSearchParams(location.search), hop = $('hop-vao'), fv = $('form-vao');
    var id = (qs.get('id') || '').trim(), khoa = (qs.get('khoa') || '').trim();
    if (id && !khoa) { try { khoa = localStorage.getItem('tao-thiep:' + id) || ''; } catch (e) {} }
    if (!API_WEB) { $('bao-khong-api').hidden = false; return; }
    function vao(id, khoa) {
      $('loi-vao').textContent = '';
      var nutMo = fv.querySelector('button.nut-chinh'), phu = !hop.open, kt = {};
      if (phu) $('man-tai').hidden = false; else { dangTai(nutMo, true); nutMo.disabled = true; }
      var xongTai = function () { $('man-tai').hidden = true; dangTai(nutMo, false); nutMo.disabled = false; };
      return docWeb('action=kiemtra&id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa))
        .then(function (k) { kt = k; return docWeb('action=thiep&id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa)); })
        .then(function (j) {
          idHienTai = id; khoaSua = khoa; duLieu = j.duLieu || {}; delete duLieu.id;
          var nhap = null; try { nhap = JSON.parse(localStorage.getItem('nhap:' + id) || 'null'); } catch (e) {}
          var hoiNhap = nhap && nhap.d ? xacNhan('Có thay đổi chưa lưu từ lần sửa trước (' + new Date(nhap.t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + '). Khôi phục các thay đổi này?', { tieuDe: 'Khôi phục thay đổi', nutOk: 'Khôi phục', nutHuy: 'Bỏ qua' }) : Promise.resolve(false);
          return hoiNhap.then(function (khoiPhuc) {
          if (khoiPhuc) { duLieu = nhap.d; delete duLieu.id; }
          else { try { localStorage.removeItem('nhap:' + id); } catch (e) {} }
          goiHienTai = kt.goi !== undefined ? kt : null; daLuuLanDau = false; veGoi();
          if (Array.isArray(kt.mauAn)) cauHinhSP.mauAn = kt.mauAn;
          if (Array.isArray(kt.nhac)) cauHinhSP.nhac = kt.nhac;
          try { localStorage.setItem('tao-thiep:' + id, khoa); } catch (e) {}
          history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(id)); // không để mã sửa trên thanh địa chỉ
          if (hop.open) hop.close();
          var xem = '/t/' + encodeURIComponent(id) + '/'; // trang có ảnh, tên chia sẻ riêng; chưa dựng thì 404.html vẫn mở được thiệp
          $('mo-thiep').href = xem; if ($('mo-thiep-2')) $('mo-thiep-2').href = xem;
          $('link-ql').href = '/quan-ly/?id=' + encodeURIComponent(id) + '&khoa=' + encodeURIComponent(khoa);
          $('link-dt').innerHTML = 'Link thiệp: <a href="' + xem + '" target="_blank" rel="noopener">' + esc(location.origin + xem) + '</a>';
          if ($('nut-gop-y')) $('nut-gop-y').hidden = false;
          return taiDsNhac().then(function () {
            dungForm(); guiXem(); coThayDoi = !!khoiPhuc; capNhatNutLuu(); if ($('nut-luu')) $('nut-luu').hidden = false; trangThai(khoiPhuc ? 'Đã khôi phục thay đổi chưa lưu' : 'Đã mở thiệp');
            if (goiHienTai && goiHienTai.hetHanThu) setTimeout(function () { hoiTuDong('ly-do'); }, 900);
          });
          });
        })
        .catch(function (e) { if (!hop.open) hop.showModal(); hop.querySelector('[data-vao="mo"]').click(); $('loi-vao').textContent = e.message; })
        .then(xongTai);
    }
    fv.addEventListener('submit', function (e) { e.preventDefault(); if (!kiemTraForm(fv)) return; vao(fv.ma.value.trim(), fv.khoa.value.trim()); });

    /* dùng thử bằng tài khoản Google: nút Google Identity Services trả mã đăng nhập (ID token), máy chủ kiểm tra lại với Google */
    var CLIENT_GG = String((window.CAU_HINH || {}).googleClientId || '').trim(), tokenGG = '', trangGG = 0; // 0 chưa tải, 1 đang tải, 2 sẵn sàng
    if (!CLIENT_GG) hop.querySelector('[data-vao="thu"]').hidden = true;
    function napGoogle() {
      if (!CLIENT_GG) { $('thu-chua-bat').hidden = false; return; }
      if (trangGG === 2) return veNutGoogle();
      if (trangGG === 1) return;
      if (window.google && google.accounts && google.accounts.id) { trangGG = 2; khoiTaoGG(); return veNutGoogle(); } // thư viện Google đã nạp sẵn
      trangGG = 1; $('nut-google').classList.add('dang-tai');
      var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
      sc.onload = function () {
        trangGG = 2; $('nut-google').classList.remove('dang-tai');
        khoiTaoGG(); veNutGoogle();
      };
      sc.onerror = function () { trangGG = 0; $('nut-google').classList.remove('dang-tai'); $('loi-google').textContent = 'Không tải được nút đăng nhập Google. Vui lòng kiểm tra kết nối mạng rồi tải lại trang.'; };
      document.head.appendChild(sc);
    }
    function khoiTaoGG() {
      google.accounts.id.initialize({ client_id: CLIENT_GG, callback: function (r) { tokenGG = r.credential; dangNhapGG(); }, auto_select: false, cancel_on_tap_outside: true });
    }
    function veNutGoogle() {
      var el = $('nut-google'); el.innerHTML = '';
      google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'vi', width: Math.min(340, Math.max(220, el.clientWidth || 300)) });
    }
    function veLaiDangNhap(loi) {
      tokenGG = ''; $('thu-da-dang-nhap').hidden = true; $('thu-dang-nhap').hidden = false; $('loi-google').textContent = loi || '';
      $('phan-thu').classList.remove('da-dang-nhap');
      if (trangGG === 2) veNutGoogle();
    }
    function moTaGoi(t) {
      if (t.khoaMa) return t.khoaMa;
      if (t.goi === 'thu') return t.hetHanThu ? 'Bản dùng thử, đã hết hạn ngày ' + ngayVN(t.hanThu) : 'Bản dùng thử, đến hết ngày ' + ngayVN(t.hanThu);
      return 'Gói ' + t.tenGoi;
    }
    function hienTaiKhoan(j) {
      $('thu-dang-nhap').hidden = true; $('thu-da-dang-nhap').hidden = false; $('thu-email').textContent = j.email;
      $('phan-thu').classList.add('da-dang-nhap');
      document.querySelectorAll('[data-so-ngay-thu]').forEach(function (x) { x.textContent = j.soNgayThu; });
      $('thu-ds').hidden = !j.thiep.length;
      $('thu-ds-ul').innerHTML = j.thiep.map(function (t, i) {
        return '<li><div><b>' + esc(t.ten || t.id) + '</b><small' + (t.hetHanThu || t.khoaMa ? ' class="canh"' : '') + '>' + esc(moTaGoi(t)) + '</small></div>' +
          '<button type="button" class="nut nut-nho" data-mo-thiep="' + i + '">Mở thiệp</button></li>';
      }).join('');
      $('thu-ds-ul').onclick = function (e) {
        var b = e.target.closest('[data-mo-thiep]'); if (!b) return;
        var t = j.thiep[+b.dataset.moThiep]; dangTai(b, true); vao(t.id, t.khoa).then(function () { dangTai(b, false); });
      };
      var het = j.conLuotThu <= 0;
      $('form-thu').hidden = het; $('thu-het-luot').hidden = !het;
      $('thu-het-luot').textContent = 'Tài khoản này đã dùng hết ' + j.thiep.filter(function (t) { return t.goi === 'thu'; }).length +
        ' lượt tạo thiệp dùng thử. Mở thiệp đã tạo ở trên hoặc nhắn Zalo để mua gói.';
    }
    function dangNhapGG() {
      $('loi-google').textContent = ''; $('nut-google').classList.add('dang-cho');
      goiWeb({ loai: 'dangNhapGoogle', token: tokenGG })
        .then(hienTaiKhoan)
        .catch(function (e) { veLaiDangNhap(e.message); })
        .then(function () { $('nut-google').classList.remove('dang-cho'); });
    }
    $('thu-doi-tk').onclick = function () { try { google.accounts.id.disableAutoSelect(); } catch (e) {} veLaiDangNhap(''); };
    var fthu = $('form-thu');
    fthu.addEventListener('submit', function (e) {
      e.preventDefault();
      var nut = fthu.querySelector('.nut-chinh'); nut.disabled = true; dangTai(nut, true); $('loi-thu').textContent = '';
      goiWeb({ loai: 'dungThu', token: tokenGG, chuRe: fthu.chuRe.value.trim(), coDau: fthu.coDau.value.trim(), mau: mauMacDinh() })
        .then(function (j) { daTao(j, true); })
        .catch(function (er) { if (/đăng nhập lại/i.test(er.message)) veLaiDangNhap(er.message); else $('loi-thu').textContent = er.message; })
        .then(function () { nut.disabled = false; dangTai(nut, false); });
    });
    // tạo xong (dùng thử hoặc bằng mã): hiện link sửa thiệp để khách lưu lại, rồi mở thiệp
    function daTao(j, thu) {
      var goc = location.origin + location.pathname.replace(/tao-thiep\/?$/, '');
      $('link-sua').value = location.origin + location.pathname + '?id=' + encodeURIComponent(j.id) + '&khoa=' + encodeURIComponent(j.khoa);
      $('link-xem').value = goc + 't/' + encodeURIComponent(j.id) + '/';
      try { localStorage.setItem('tao-thiep:' + j.id, j.khoa); } catch (er) {}
      $('td-luu-link').textContent = thu ? 'Đã tạo thiệp dùng thử' : 'Đã tạo thiệp';
      $('bao-thu').hidden = !thu;
      if ($('bao-sheet')) $('bao-sheet').hidden = !j.coSheet;
      hop.close(); $('hop-luu-link').showModal();
      // nút × và phím Esc cũng mở thiệp vừa tạo (không để lại màn hình trống)
      var batDau = function () { $('hop-luu-link').close(); vao(j.id, j.khoa); };
      $('bat-dau').onclick = batDau; $('dong-luu-link').onclick = batDau;
      $('hop-luu-link').oncancel = function (ev) { ev.preventDefault(); batDau(); };
    }

    // tab Dùng thử / Tạo bằng mã / Sửa thiệp đã tạo
    function chonTab(t) {
      hop.querySelectorAll('[data-vao]').forEach(function (b) { b.classList.toggle('dang', b.dataset.vao === t); });
      $('phan-thu').hidden = t !== 'thu'; $('form-tao').hidden = t !== 'tao'; fv.hidden = t !== 'mo';
      if (t === 'thu') napGoogle();
    }
    hop.querySelectorAll('[data-vao]').forEach(function (b) { b.onclick = function () { chonTab(b.dataset.vao); }; });
    // đóng hộp: đang sửa một thiệp thì chỉ đóng, chưa có thiệp thì về trang chủ (không để lại màn hình trống)
    function dongVao() { if (idHienTai) hop.close(); else location.href = location.pathname.replace(/tao-thiep\/?$/, ''); }
    $('dong-vao').onclick = dongVao;
    hop.addEventListener('cancel', function (e) { e.preventDefault(); dongVao(); });
    var zalo = String((window.CAU_HINH || {}).zalo || '').replace(/\D/g, '');
    $('lien-he').href = zalo ? 'https://zalo.me/' + zalo : '/';
    if ($('kh-zalo')) $('kh-zalo').href = zalo ? 'https://zalo.me/' + zalo : '/';
    var ft = $('form-tao');
    ft.addEventListener('submit', function (e) {
      e.preventDefault();
      $('loi-tao').textContent = '';
      if (!kiemTraForm(ft)) return;
      var nut = ft.querySelector('button.nut-chinh'); nut.disabled = true; dangTai(nut, true);
      goiWeb({ loai: 'taoThiep', mau: mauMacDinh(), chuRe: ft.chuRe.value.trim(), coDau: ft.coDau.value.trim(), maCuaHang: ft.maCuaHang.value.trim(), gmail: ft.gmail ? ft.gmail.value.trim() : '' })
        .then(function (j) { daTao(j, false); })
        .catch(function (er) {
          $('loi-tao').textContent = er.message;
          if (er.canTen) { batBuoc(ft.chuRe, true); batBuoc(ft.coDau, true); kiemTraForm(ft); } // mã chưa có tên ở cửa hàng: bắt nhập tên
        })
        .then(function () { nut.disabled = false; dangTai(nut, false); });
    });
    $('chep-link').onclick = function () {
      var b = this, txt = 'Link sửa thiệp (giữ riêng): ' + $('link-sua').value + '\nLink thiệp gửi khách mời: ' + $('link-xem').value;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b.textContent = 'Đã sao chép'; }, function () { $('link-sua').select(); });
    };
    if (id && khoa) vao(id, khoa);
    else { fv.ma.value = id; chonTab(id ? 'mo' : (CLIENT_GG ? 'thu' : 'tao')); hop.showModal(); }
  }
})();
