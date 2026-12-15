/* Hộp xem trước toàn màn hình cho các thẻ trong Bộ sưu tập: mở thiệp mẫu thật (/mau/<mã>/) trong khung điện thoại hoặc máy tính,
   chuyển mẫu trước/sau (nút hoặc phím ←/→), đóng bằng nút, Esc hoặc "Quay lại bộ sưu tập".
   "Đặt thiệp mẫu này" dùng lại nút "Chọn mẫu này" của thẻ: điền tên mẫu vào tin nhắn Zalo ở mục Đặt thiệp. */
(function () {
  var bst = document.getElementById('bo-suu-tap'), hop = document.getElementById('bst-xem');
  if (!bst || !hop) return;
  var MAU = [].map.call(bst.querySelectorAll('.bst-the'), function (li) {
    return { id: li.getAttribute('data-mau'), ten: li.querySelector('h3').textContent, dongY: li.querySelector('.bst-dong-y').textContent,
      moTa: li.querySelector('.bst-mo-ta').textContent, chon: li.querySelector('.bst-chon') };
  });
  function duongDan(m) { return '/mau/' + m.id + '/?khach=' + encodeURIComponent('Quý khách'); }

  if (typeof hop.showModal !== 'function') { // trình duyệt rất cũ: mở thiệp mẫu ở thẻ mới
    bst.addEventListener('click', function (e) {
      var nut = e.target.closest('[data-xem]'); if (!nut) return;
      window.open(duongDan(MAU[[].indexOf.call(bst.querySelectorAll('.bst-the'), nut.closest('.bst-the'))]), '_blank', 'noopener');
    });
    return;
  }

  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var may = hop.querySelector('.bst-may'), man = hop.querySelector('.bst-may-man'), khung = man.querySelector('iframe');
  var KICH = { 'dien-thoai': [375, 780], 'may-tinh': [1280, 800] }; // kích thước thật của trang thiệp trước khi thu nhỏ vào khung
  var vt = 0, cheDo = 'dien-thoai', truocDo = null, henDong = 0;
  function $(id) { return document.getElementById(id); }

  function canhCo() { // thu nhỏ trang thiệp cho vừa khung đang chọn
    var k = KICH[cheDo], ti = man.clientWidth / k[0];
    if (!ti) return;
    khung.style.width = k[0] + 'px';
    khung.style.height = man.clientHeight / ti + 'px';
    khung.style.transform = 'scale(' + ti + ')';
  }
  function hien(i) {
    vt = (i + MAU.length) % MAU.length;
    var m = MAU[vt], truoc = MAU[(vt - 1 + MAU.length) % MAU.length], sau = MAU[(vt + 1) % MAU.length];
    $('bst-xem-vi-tri').textContent = String(vt + 1).padStart(2, '0');
    $('bst-xem-dong-y').textContent = m.dongY;
    $('bst-xem-ten').textContent = 'Mẫu ' + m.ten;
    $('bst-xem-mo-ta').textContent = m.moTa;
    $('bst-xem-truoc').textContent = truoc.ten;
    $('bst-xem-sau').textContent = sau.ten;
    khung.title = 'Xem trước mẫu thiệp ' + m.ten;
    man.classList.add('dang-tai');
    khung.src = duongDan(m);
  }
  khung.addEventListener('load', function () {
    man.classList.remove('dang-tai');
    // Esc khi đang bấm trong thiệp mẫu (cùng tên miền) cũng đóng hộp
    try { khung.contentWindow.addEventListener('keydown', function (e) { if (e.key === 'Escape') dong(); }); } catch (e) {}
  });

  function mo(i) {
    clearTimeout(henDong);
    truocDo = document.activeElement;
    hien(i);
    // khoá cuộn trang phía sau, bù chỗ thanh cuộn để bố cục không xê dịch
    document.documentElement.style.paddingRight = (innerWidth - document.documentElement.clientWidth) + 'px';
    document.documentElement.classList.add('bst-khoa');
    hop.showModal();
    canhCo();
    requestAnimationFrame(function () { hop.classList.add('mo'); });
  }
  function dong(sau) {
    if (!hop.open || !hop.classList.contains('mo')) return;
    hop.classList.remove('mo');
    henDong = setTimeout(function () {
      hop.close();
      khung.src = 'about:blank'; // tắt nhạc nền của thiệp mẫu
      document.documentElement.classList.remove('bst-khoa');
      document.documentElement.style.paddingRight = '';
      if (truocDo && truocDo.focus) truocDo.focus({ preventScroll: true });
      if (sau) sau();
    }, GIAM ? 0 : 400);
  }

  bst.addEventListener('click', function (e) {
    var nut = e.target.closest('[data-xem]');
    if (!nut) return;
    mo([].indexOf.call(bst.querySelectorAll('.bst-the'), nut.closest('.bst-the')));
  });
  hop.addEventListener('cancel', function (e) { e.preventDefault(); dong(); }); // Esc: đóng có hiệu ứng
  hop.addEventListener('click', function (e) {
    if (e.target.closest('[data-dong]')) dong();
    var buoc = e.target.closest('[data-buoc]');
    if (buoc) hien(vt + Number(buoc.getAttribute('data-buoc')));
    var nutCheDo = e.target.closest('[data-che-do]');
    if (nutCheDo && nutCheDo.tagName === 'BUTTON') {
      cheDo = nutCheDo.getAttribute('data-che-do');
      may.setAttribute('data-che-do', cheDo);
      hop.querySelectorAll('.bst-che-do button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === nutCheDo)); });
      canhCo();
    }
  });
  hop.querySelector('.bst-xem-dat').addEventListener('click', function (e) {
    e.preventDefault();
    var chon = MAU[vt].chon;
    dong(function () { chon.click(); });
  });
  hop.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    hien(vt + (e.key === 'ArrowRight' ? 1 : -1));
  });
  window.addEventListener('resize', function () { if (hop.open) canhCo(); });
})();
