/* Về chúng tôi: các thẻ thông tin hiện lần lượt từng thẻ theo cuộn, chạy từ trên xuống.
   Mỗi thẻ hiện dần từ phía trên, trôi xuống tới giữa màn hình (dừng lâu nhất ở đây cho dễ đọc), rồi trôi tiếp xuống và mờ đi
   trong lúc thẻ sau vào từ trên. JS này chỉ ghi transform/opacity trong requestAnimationFrame. */
(function () {
  var muc = document.getElementById('ve-chung-toi');
  if (!muc) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // giữ bố cục tĩnh: lưới thẻ
  var san = muc.querySelector('.vct-san'), dau = muc.querySelector('.vct-dau'), dsThe = [].slice.call(muc.querySelectorAll('.vct-the')), cham = muc.querySelectorAll('.vct-tien-do li');
  var N = dsThe.length, DAU = 0.6; // DAU: đoạn cuộn đầu để thẻ thứ nhất trôi tới giữa
  muc.style.setProperty('--vct-buoc', N - 1 + DAU);
  var W, H, yGiua, quang, kt = [], truoc = [], cho = 0, dangXem = false, chay = false;
  function kep(v, a, b) { return v < a ? a : v > b ? b : v; }

  // màn quá thấp (điện thoại xoay ngang) không đủ chỗ cho thẻ trôi: trả về bố cục tĩnh, xoay lại thì chạy tiếp
  function cheDo() {
    var moi = innerHeight >= 560;
    if (moi === chay) return;
    chay = moi;
    truoc = [];
    muc.classList.toggle('vct-chay', chay);
    if (chay) return;
    dsThe.forEach(function (el) { el.removeAttribute('style'); });
    muc.classList.remove('vct-da-cuon', 'vct-xong');
  }

  function doKich() {
    cheDo();
    if (!chay) return;
    W = san.clientWidth; H = san.clientHeight;
    if (!W || !H) return;
    kt = dsThe.map(function (el) { return [el.offsetWidth, el.offsetHeight]; });
    var tren = dau.offsetTop + dau.offsetHeight + 12, duoi = H - Math.max(56, H * 0.08); // vùng giữa tiêu đề và chấm tiến độ
    yGiua = (tren + duoi) / 2;
    quang = (duoi - tren) * 0.5; // thẻ đi từ yGiua − quang (vào) tới yGiua + quang (ra)
    truoc = [];
    capNhat();
  }

  function capNhat() {
    cho = 0;
    if (!W || !chay) return;
    var r = muc.getBoundingClientRect();
    var p = kep(-r.top / (r.height - H), 0, 1); // 0 → 1 trong đoạn khung dính
    var buoc = p * (N - 1 + DAU) - DAU; // thẻ i ở giữa màn hình khi buoc = i

    dsThe.forEach(function (el, i) {
      var s = kep(buoc - i, -1, 1);
      var f = s - Math.sin(2 * Math.PI * s) / (2 * Math.PI); // chậm lại ở giữa, không giật
      var o = (1 + Math.cos(Math.PI * f)) / 2;
      if (s > 0) o *= o; // qua giữa thì mờ nhanh hơn để nhường chỗ thẻ sau
      var x = Math.round(W / 2 - kt[i][0] / 2), y = Math.round(yGiua + f * quang - kt[i][1] / 2); // px nguyên cho chữ nét
      var tf = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (0.86 + 0.14 * o).toFixed(3) + ')';
      var t = truoc[i] || (truoc[i] = {});
      if (t.tf !== tf) el.style.transform = t.tf = tf;
      var op = o < 0.02 ? 0 : +o.toFixed(3);
      if (t.op !== op) { el.style.opacity = t.op = op; el.style.visibility = op ? 'visible' : 'hidden'; el.style.zIndex = Math.round(op * 10); }
    });

    var hien = Math.round(kep(buoc, 0, N - 1));
    cham.forEach(function (c, i) { c.classList.toggle('vct-hien', i <= hien); });
    muc.classList.toggle('vct-da-cuon', p > 0.02);
    muc.classList.toggle('vct-xong', p > 0.985);
  }

  function hen() { if (!cho) cho = requestAnimationFrame(capNhat); }
  new IntersectionObserver(function (ds) { dangXem = ds[0].isIntersecting; if (dangXem) hen(); }, { rootMargin: '50% 0px' }).observe(muc);
  addEventListener('scroll', function () { if (dangXem) hen(); }, { passive: true });
  new ResizeObserver(doKich).observe(san);
  addEventListener('resize', doKich);
})();
