/* Đầu trang bán hàng: đổi sang nền ngà khi cuộn, mở/đóng menu toàn màn hình trên màn hình hẹp. */
(function () {
  var dt = document.querySelector('.dt');
  if (!dt) return;
  var nut = dt.querySelector('.dt-mo'), menu = dt.querySelector('.dt-menu');

  // phần mở đầu nền sáng: chuyển nền ngà ngay khi nội dung bắt đầu trượt xuống dưới đầu trang, tránh chữ chồng chữ
  var cuon = null, cho = 0;
  function kiem() {
    cho = 0;
    var c = scrollY > 24;
    if (c !== cuon) { cuon = c; dt.classList.toggle('dt--cuon', c); }
  }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(kiem); }, { passive: true });
  kiem();

  var mo = false;
  function datMenu(m, traFocus) {
    if (m === mo) return;
    mo = m;
    dt.classList.toggle('dt--mo', m);
    document.documentElement.classList.toggle('dt-khoa', m); // khoá cuộn nền
    nut.setAttribute('aria-expanded', String(m));
    nut.setAttribute('aria-label', m ? 'Đóng menu' : 'Mở menu');
    // phần còn lại của trang không nhận focus/chạm khi menu đang mở
    Array.prototype.forEach.call(document.body.children, function (el) { if (el !== dt) el.inert = m; });
    if (m) menu.querySelector('a').focus({ preventScroll: true });
    else if (traFocus) nut.focus();
  }

  nut.addEventListener('click', function () { datMenu(!mo, true); });
  menu.addEventListener('click', function (e) { if (e.target === menu) datMenu(false, true); }); // chạm vào khoảng trống
  dt.addEventListener('click', function (e) { if (mo && e.target.closest('a')) datMenu(false); }); // chọn mục: đóng rồi để trình duyệt cuộn tới
  document.addEventListener('keydown', function (e) { if (mo && e.key === 'Escape') datMenu(false, true); });
  var rong = matchMedia('(min-width: 1100px)');
  rong.addEventListener('change', function () { if (rong.matches) datMenu(false); });
})();
