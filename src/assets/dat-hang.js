/* Đặt thiệp: nhận gói từ Bảng giá và mẫu từ Bộ sưu tập, kiểm tra form, gửi qua đường gửi của mục Liên hệ
   (window.LIEN_HE từ lien-he.js → Apps Script, trang tính LienHe, chủ đề "Đặt thiệp — Gói …"), rồi hiện lời cảm ơn có tên khách. */
(function () {
  var form = document.getElementById('dh-form');
  if (!form) return;
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var giay = form.parentNode, camOn = document.getElementById('dh-cam-on');
  var nutGui = form.querySelector('.dh-nut'), chuNut = nutGui.querySelector('.dh-nut-chu'), trangThai = document.getElementById('dh-trang-thai');
  var chipMau = document.getElementById('dh-mau'), o = form.elements, mau = '';
  function lh() { return window.LIEN_HE || {}; }
  // chọn gói bằng 3 thẻ; ô chọn gốc (ẩn) giữ giá trị để kiểm tra và gửi như trước
  var nhomGoi = form.querySelector('.dh-goi-chon');
  function dongBoGoi() { nhomGoi.querySelectorAll('input').forEach(function (r) { r.checked = r.value === o.goi.value; }); }
  nhomGoi.addEventListener('change', function (e) { o.goi.value = e.target.value; o.goi.dispatchEvent(new Event('change')); });
  o.goi.addEventListener('focus', function () { (nhomGoi.querySelector(':checked') || nhomGoi.querySelector('input')).focus(); });

  // ngày cưới từ hôm nay trở đi (theo giờ máy khách)
  var homNay = new Date(); homNay.setMinutes(homNay.getMinutes() - homNay.getTimezoneOffset());
  o.ngay.min = homNay.toISOString().slice(0, 10);

  /* ---------- nhận lựa chọn từ Bảng giá và Bộ sưu tập ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-goi], a[data-mau]');
    if (!a || a.closest('#dat-hang')) return;
    if (a.dataset.goi) {
      o.goi.value = a.dataset.goi; dongBoGoi();
      if (o.goi.hasAttribute('aria-invalid')) kiemO(o.goi);
      var khung = o.goi.closest('.dh-o');
      khung.classList.remove('dh-vua-chon'); void khung.offsetWidth; khung.classList.add('dh-vua-chon'); // chạy lại vệt nhũ mỗi lần chọn
      if (e.detail === 0) setTimeout(function () { o.ten.focus({ preventScroll: true }); }, 600); // bấm bằng bàn phím: vào thẳng ô đầu
    }
    if (a.dataset.mau) { mau = a.dataset.mau; chipMau.querySelector('b').textContent = a.dataset.mau; chipMau.hidden = false; }
  });
  chipMau.querySelector('button').addEventListener('click', function () { mau = ''; chipMau.hidden = true; });

  /* ---------- kiểm tra ---------- */
  var KIEM = {
    ten: function (v) { return v.length >= 2 ? '' : 'Xin cho biết họ và tên của bạn.'; },
    sdt: function (v) { return lh().laSdt && lh().laSdt(v) ? '' : 'Số điện thoại chưa đúng, ví dụ 0912 345 678.'; },
    email: function (v) { return !v || (lh().laEmail && lh().laEmail(v)) ? '' : 'Email chưa đúng, bạn kiểm tra lại giúp nhé.'; },
    goi: function (v) { return v ? '' : 'Chọn một gói thiệp.'; },
    ngay: function (v) { return !v ? 'Chọn ngày cưới của hai bạn.' : v < o.ngay.min ? 'Ngày cưới cần từ hôm nay trở đi.' : ''; },
    soLuong: function (v) { var n = Number(v); return Number.isInteger(n) && n >= 1 && n <= 5000 ? '' : 'Nhập số khách từ 1 đến 5000.'; }
  };
  var CAC_O = Object.keys(KIEM).map(function (ten) { return o[ten]; });
  function kiemO(el) {
    var loi = KIEM[el.name](el.value.trim());
    el.setAttribute('aria-invalid', loi ? 'true' : 'false');
    if (el === o.goi) nhomGoi.setAttribute('aria-invalid', loi ? 'true' : 'false');
    document.getElementById(el.getAttribute('aria-describedby')).textContent = loi;
    return !loi;
  }
  CAC_O.forEach(function (el) {
    // báo lỗi sau khi rời ô đã gõ, cập nhật ngay khi sửa; không báo lỗi ô chưa chạm tới
    el.addEventListener('blur', function () { if (el.value.trim() || el.hasAttribute('aria-invalid')) kiemO(el); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { if (el.getAttribute('aria-invalid') === 'true') kiemO(el); });
  });

  /* ---------- gửi ---------- */
  var dangGui = false;
  function datDangGui(b) {
    dangGui = b; nutGui.disabled = b;
    nutGui.setAttribute('aria-busy', b ? 'true' : 'false');
    chuNut.textContent = b ? 'Đang gửi…' : 'Gửi yêu cầu đặt thiệp';
  }
  function baoLoi(loi) {
    trangThai.textContent = loi && loi.message === 'chua-ket-noi'
      ? 'Mục đặt thiệp chưa kết nối máy chủ nên yêu cầu chưa được gửi.'
      : 'Chưa gửi được yêu cầu. Bạn thử lại sau ít phút.';
    var zalo = lh().zalo;
    if (zalo) {
      var a = document.createElement('a');
      a.href = zalo.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Zalo ' + zalo.chu;
      trangThai.append(' Hoặc nhắn ', a, '.');
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (dangGui) return; // chặn bấm gửi hai lần
    var sai = CAC_O.filter(function (el) { return !kiemO(el); });
    if (sai.length) { sai[0].focus(); return; }
    var v = {};
    CAC_O.concat(o.yeuCau).forEach(function (el) { v[el.name] = el.value.trim(); });
    var ngayVN = v.ngay.split('-').reverse().join('/');
    var duLieu = {
      website: o.website.value, ten: v.ten,
      lienLac: v.sdt + (v.email ? ' · ' + v.email : ''),
      chuDe: 'Đặt thiệp — ' + v.goi,
      loiNhan: ['Gói: ' + v.goi, 'Ngày cưới: ' + ngayVN, 'Số khách dự kiến: ' + v.soLuong,
        mau && 'Mẫu: ' + mau, v.email && 'Email: ' + v.email, v.yeuCau && 'Yêu cầu: ' + v.yeuCau].filter(Boolean).join('\n')
    };
    trangThai.textContent = '';
    datDangGui(true);
    var gui = lh().gui ? lh().gui(duLieu) : Promise.reject(new Error('chua-ket-noi'));
    gui.then(function () {
      document.getElementById('dh-ct-ten').textContent = v.ten.split(/\s+/).pop(); // tên gọi: chữ cuối của họ tên
      document.getElementById('dh-ct-goi').textContent = v.goi;
      document.getElementById('dh-ct-ngay').textContent = ngayVN;
      document.getElementById('dh-ct-sdt').textContent = v.sdt;
      form.classList.add('dh-dang-xong'); // dangGui giữ true: form đã xong, không gửi lại
      setTimeout(function () {
        form.hidden = true;
        camOn.hidden = false;
        var r = giay.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) giay.scrollIntoView({ behavior: GIAM ? 'auto' : 'smooth', block: 'center' });
        document.getElementById('dh-cam-on-tieu-de').focus({ preventScroll: true });
      }, GIAM ? 0 : 350);
    }, function (loi) {
      datDangGui(false);
      baoLoi(loi);
    });
  });
})();
