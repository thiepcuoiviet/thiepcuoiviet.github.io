/* Bảng giá: tấm thiệp ba gói luôn mở sẵn, mở ra từ mép trên khi cuộn tới (hiệu ứng trong bang-gia.css).
   Bấm "Chọn gói này" thì đánh dấu gói; dat-hang.js điền gói vào form, đoạn script cuối trang cuộn tới mục Đặt thiệp. */
(function () {
  var muc = document.getElementById('bang-gia');
  if (!muc) return;

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    muc.classList.add('bg-cho');
    var io = new IntersectionObserver(function (ds) {
      if (!ds[0].isIntersecting) return;
      io.disconnect();
      muc.classList.replace('bg-cho', 'bg-da-mo');
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(muc.querySelector('.bg-thiep'));
  }

  muc.querySelectorAll('.bg-chon').forEach(function (a) {
    a.addEventListener('click', function () {
      muc.querySelectorAll('.bg-goi--da-chon').forEach(function (g) { g.classList.remove('bg-goi--da-chon'); });
      a.closest('.bg-goi').classList.add('bg-goi--da-chon');
    });
  });
})();
