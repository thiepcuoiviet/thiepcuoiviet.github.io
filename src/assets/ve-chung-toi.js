/* Về chúng tôi: thẻ thông tin bay theo quỹ đạo elip quanh nhẫn cưới khi cuộn.
   Mỗi thẻ vào từ đáy quỹ đạo, đi lên theo phía phải, dừng ở đỉnh (chỗ dễ đọc nhất), rồi đi tiếp sang trái và mờ dần
   trong lúc thẻ sau vào từ đáy. Nhẫn 3D vẽ bởi nhan-cuoi.js theo window.VCT_NHAN; JS này chỉ ghi transform/opacity trong requestAnimationFrame. */
(function () {
  var muc = document.getElementById('ve-chung-toi');
  if (!muc) return;
  var san = muc.querySelector('.vct-san'), dau = muc.querySelector('.vct-dau'), dsThe = [].slice.call(muc.querySelectorAll('.vct-the')), cham = muc.querySelectorAll('.vct-tien-do li');
  var N = dsThe.length, NGHIENG = -52, DAU = 0.6; // DAU: đoạn cuộn đầu để thẻ thứ nhất bay từ dưới lên tới đỉnh
  var nhan = window.VCT_NHAN = { quay: 0, nghieng: NGHIENG, to: 0.95, y: 0, mau: '#f2d6a2', chatLieu: { metalness: 0.8, roughness: 0.28, envMapIntensity: 1.6 } }; // vàng sâm panh; số đo cho khung tĩnh
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // giữ bố cục tĩnh: nhẫn và lưới thẻ

  muc.style.setProperty('--vct-buoc', N - 1 + DAU);
  var DO = Math.PI / 180, W, H, cx, cy, rx, ry, kt = [], truoc = [], cho = 0, dangXem = false, chay = false;
  var TINH = { quay: 0, nghieng: NGHIENG, to: nhan.to, y: nhan.y };
  function kep(v, a, b) { return v < a ? a : v > b ? b : v; }

  // màn quá thấp (điện thoại xoay ngang) không đủ chỗ cho thẻ bay quanh nhẫn: trả về bố cục tĩnh, xoay lại thì chạy tiếp
  function cheDo() {
    var moi = innerHeight >= 560;
    if (moi === chay) return;
    chay = moi;
    truoc = [];
    muc.classList.toggle('vct-chay', chay);
    if (chay) return;
    dsThe.forEach(function (el) { el.removeAttribute('style'); });
    ['--vct-r2', '--vct-cy', '--vct-tam', '--vct-quay', '--vct-nghieng'].forEach(function (k) { san.style.removeProperty(k); });
    muc.classList.remove('vct-da-cuon', 'vct-xong');
    Object.assign(nhan, TINH);
    if (window.VCT_VE_NHAN) window.VCT_VE_NHAN();
  }

  function doKich() {
    cheDo();
    if (!chay) return;
    W = san.clientWidth; H = san.clientHeight;
    if (!W || !H) return;
    var hep = W < 700;
    var R = Math.min(W * (hep ? 0.34 : 0.26), H * 0.27); // bán kính nhẫn trên màn hình (px)
    kt = dsThe.map(function (el) { return [el.offsetWidth, el.offsetHeight]; });
    var caoThe = Math.max.apply(null, kt.map(function (k) { return k[1]; }));
    rx = Math.max(R * 1.35, hep ? W * 0.34 : 0);
    cx = W / 2;
    var dinh = Math.max(H * 0.4, dau.offsetTop + dau.offsetHeight + 16 + caoThe / 2); // tâm thẻ ở đỉnh: ngay dưới tiêu đề
    // quỹ đạo dọc ôm theo nhẫn; màn hẹp hoặc cao thì nới ra để thẻ ở đỉnh không che hết nhẫn và nhẫn không bỏ trống nửa dưới
    ry = Math.max(R * Math.cos(NGHIENG * DO) * 1.35 + 18, hep ? caoThe * 0.5 : 0, (H - dinh) * 0.4);
    cy = dinh + ry;
    // đổi px sang đơn vị cảnh 3D: máy quay nhan-cuoi.js có góc nhìn dọc 30°, lùi xa hơn khi khung dọc
    var z = W / H < 1 ? 6 * Math.min(1.9, 0.9 * H / W) : 6, pxMoiDonVi = H / (2 * z * Math.tan(15 * DO));
    nhan.to = R / (1.085 * pxMoiDonVi); // 1.085: bán kính ngoài của thân nhẫn
    nhan.y = -(cy - H / 2) / pxMoiDonVi;
    san.style.setProperty('--vct-r2', 2 * R + 'px');
    san.style.setProperty('--vct-cy', cy + 'px');
    san.style.setProperty('--vct-tam', (cy / H * 100).toFixed(1) + '%');
    truoc = [];
    capNhat();
  }

  function capNhat() {
    cho = 0;
    if (!W || !chay) return;
    var r = muc.getBoundingClientRect();
    var vao = kep(1 - r.top / H, 0, 1); // 0 → 1 khi mục cuộn vào màn hình
    var p = kep(-r.top / (r.height - H), 0, 1); // 0 → 1 trong đoạn khung dính
    var buoc = p * (N - 1 + DAU) - DAU; // thẻ i ở đỉnh quỹ đạo khi buoc = i

    // nhẫn: xoay từ nghiêng nghiêng vào chính diện khi mục hiện ra, rồi lắc nhẹ theo cuộn cho vệt sáng trượt trên mặt vàng
    var e = 1 - Math.pow(1 - vao, 3);
    nhan.quay = (1 - e) * 70 + Math.sin(p * Math.PI * 2) * 16;
    nhan.nghieng = NGHIENG * (1 + (1 - e) * 0.4); // nhìn nhẫn hơi từ dưới lên: mặt ngoài phản chiếu phần sáng của môi trường
    san.style.setProperty('--vct-quay', nhan.quay.toFixed(1) + 'deg');
    san.style.setProperty('--vct-nghieng', nhan.nghieng.toFixed(1) + 'deg');
    if (window.VCT_VE_NHAN) window.VCT_VE_NHAN();

    dsThe.forEach(function (el, i) {
      var s = kep(buoc - i, -1, 1);
      var f = s - Math.sin(2 * Math.PI * s) / (2 * Math.PI); // chậm lại ở đỉnh và đáy, không giật
      var g = -Math.PI / 2 - f * Math.PI; // góc trên quỹ đạo: −90° là đỉnh; s = −1 ở đáy, đi lên theo phía phải
      var o = (1 + Math.cos(Math.PI * f)) / 2;
      if (s > 0) o *= o; // qua đỉnh thì mờ nhanh hơn để nhường chỗ thẻ sau
      var x = Math.round(cx + Math.cos(g) * rx - kt[i][0] / 2), y = Math.round(cy + Math.sin(g) * ry - kt[i][1] / 2); // px nguyên cho chữ nét
      var tf = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (Math.cos(g) * -7).toFixed(2) + 'deg) scale(' + (0.7 + 0.3 * o).toFixed(3) + ')';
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
