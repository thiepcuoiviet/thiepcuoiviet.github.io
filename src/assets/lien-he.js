/* Mục Liên hệ cuối trang bán hàng: kênh liên hệ lấy từ du-lieu/cau-hinh.json, hiện dần khi cuộn tới,
   phong bì mở ra form, kiểm tra và gửi lời nhắn tới máy chủ Apps Script (trang tính LienHe). */
(function () {
  var muc = document.getElementById('lien-he');
  if (!muc) return;
  var CH = window.CAU_HINH || {};
  var GIAM_CHUYEN_DONG = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function laEmail(s) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(s || '').trim()); }
  function laSdt(s) { return /^(\+?84|0)\d{8,10}$/.test(String(s || '').replace(/[\s.\-()]/g, '')); }
  function laLink(s) { return /^https:\/\/[^\s]+$/i.test(String(s || '').trim()); }
  function rutGon(u) { return u.trim().replace(/^https:\/\/(www\.)?/i, '').replace(/\/$/, ''); }

  /* ---------- kênh liên hệ: khoá nào trống trong cau-hinh.json thì kênh đó ẩn ---------- */
  var soZalo = String(CH.zalo || '').replace(/\D/g, '');
  var zalo = soZalo ? { href: 'https://zalo.me/' + soZalo, chu: soZalo.replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3') } : null;
  var KENH = {
    email: laEmail(CH.email) ? { href: 'mailto:' + CH.email.trim(), chu: CH.email.trim() } : null,
    zalo: zalo,
    facebook: laLink(CH.facebook) ? { href: CH.facebook.trim(), chu: rutGon(CH.facebook) } : null,
    instagram: laLink(CH.instagram) ? { href: CH.instagram.trim(), chu: rutGon(CH.instagram) } : null
  };
  muc.querySelectorAll('[data-kenh]').forEach(function (li) {
    var k = KENH[li.getAttribute('data-kenh')];
    if (!k) return;
    li.querySelector('a').href = k.href;
    li.querySelector('b').textContent = k.chu;
    li.hidden = false;
  });

  /* ---------- hiện dần khi cuộn tới: mỗi khối hiện khi chính nó vào màn hình ---------- */
  var phongBi = document.getElementById('phong-bi');
  if (!GIAM_CHUYEN_DONG && 'IntersectionObserver' in window) {
    var khoi = [muc, muc.querySelector('.lh-chu'), phongBi, muc.querySelector('.lh-loi-ket')];
    var ioHien = new IntersectionObserver(function (ds) {
      ds.forEach(function (d) {
        if (!d.isIntersecting) return;
        var el = d.target;
        el.classList.replace('lh-cho', 'lh-hien');
        ioHien.unobserve(el);
        // bỏ lớp sau khi hiện xong để độ trễ của hiệu ứng vào không dính sang hiệu ứng rê chuột
        setTimeout(function () { el.classList.remove('lh-hien'); }, 2600);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    khoi.forEach(function (el) { el.classList.add('lh-cho'); ioHien.observe(el); });
    // hạt bụi vàng và ánh sáng nền chỉ chạy khi mục đang trên màn hình
    new IntersectionObserver(function (ds) { muc.classList.toggle('lh-dang-xem', ds[0].isIntersecting); }).observe(muc);
  }

  /* ---------- phong bì ---------- */
  var nutMo = phongBi.querySelector('.mo-thu'), thu = document.getElementById('la-thu');
  phongBi.classList.add('dong');
  nutMo.addEventListener('click', function (e) {
    var banPhim = e.detail === 0; // bấm bằng phím Enter/Space: chuyển con trỏ vào ô đầu tiên
    phongBi.classList.remove('dong');
    nutMo.setAttribute('aria-expanded', 'true');
    // khi thư nở ra, trình duyệt có thể tự cuộn giữ chỗ phần bên dưới làm thư trôi khỏi màn hình: tắt tạm việc đó
    var goc = document.documentElement;
    goc.style.overflowAnchor = 'none';
    setTimeout(function () {
      goc.style.overflowAnchor = '';
      var tren = thu.getBoundingClientRect().top;
      if (tren < 70 || tren > innerHeight * 0.55) thu.scrollIntoView({ behavior: GIAM_CHUYEN_DONG ? 'auto' : 'smooth', block: 'start' });
      if (banPhim) document.getElementById('lh-ten').focus({ preventScroll: true });
    }, GIAM_CHUYEN_DONG ? 0 : 1500);
  });

  /* ---------- gửi lời nhắn ----------
     Nơi nhận nằm gọn trong hàm này: đổi sang API khác thì chỉ sửa ở đây (trả Promise, gửi được thì resolve). */
  function guiLienHe(duLieu) {
    var url = String(CH.apiUrl || '').trim();
    if (!url) return Promise.reject(new Error('chua-ket-noi'));
    var huy = window.AbortController ? new AbortController() : null;
    var hen = setTimeout(function () { if (huy) huy.abort(); }, 20000);
    // không đặt Content-Type để trình duyệt gửi text/plain, Apps Script nhận được mà không cần preflight
    return fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ loai: 'lienHe' }, duLieu)), signal: huy && huy.signal })
      .then(function (r) { return r.json(); })
      .then(function (kq) { clearTimeout(hen); if (!kq || !kq.ok) throw new Error((kq && kq.loi) || 'loi-may-chu'); },
            function (loi) { clearTimeout(hen); throw loi; });
  }

  window.LIEN_HE = { gui: guiLienHe, laEmail: laEmail, laSdt: laSdt, zalo: zalo }; // form Đặt thiệp (dat-hang.js) gửi qua cùng đường này

  var form = document.getElementById('lh-form'), nutGui = form.querySelector('.lh-nut'), chuNut = nutGui.querySelector('.lh-nut-chu');
  var trangThai = document.getElementById('lh-trang-thai'), dangGui = false;
  var KIEM = {
    ten: function (v) { return v.length >= 2 ? '' : 'Vui lòng nhập họ và tên.'; },
    lienLac: function (v) { return laEmail(v) || laSdt(v) ? '' : 'Nhập email hoặc số điện thoại để chúng tôi liên lạc lại.'; },
    chuDe: function (v) { return v ? '' : 'Chọn nội dung bạn cần tư vấn.'; },
    loiNhan: function (v) { return v.length >= 10 ? '' : 'Lời nhắn cần ít nhất 10 ký tự.'; }
  };
  var O = Object.keys(KIEM).map(function (ten) { return form.elements[ten]; });
  function kiemO(o) {
    var loi = KIEM[o.name](o.value.trim());
    o.setAttribute('aria-invalid', loi ? 'true' : 'false');
    document.getElementById(o.getAttribute('aria-describedby')).textContent = loi;
    return !loi;
  }
  O.forEach(function (o) {
    // báo lỗi sau khi khách rời ô đã gõ, rồi cập nhật ngay khi sửa; không báo lỗi ô chưa chạm tới
    o.addEventListener('blur', function () { if (o.value.trim() || o.hasAttribute('aria-invalid')) kiemO(o); });
    o.addEventListener('input', function () { if (o.getAttribute('aria-invalid') === 'true') kiemO(o); });
  });

  function datDangGui(b) {
    dangGui = b;
    nutGui.disabled = b;
    nutGui.setAttribute('aria-busy', b ? 'true' : 'false');
    chuNut.textContent = b ? 'Đang gửi…' : 'Gửi lời nhắn';
  }
  function baoLoi(loi) {
    trangThai.textContent = loi && loi.message === 'chua-ket-noi'
      ? 'Mục liên hệ chưa kết nối máy chủ nên lời nhắn chưa được gửi.'
      : 'Chưa gửi được lời nhắn. Bạn thử lại sau ít phút.';
    if (zalo) {
      var a = document.createElement('a');
      a.href = zalo.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Zalo ' + zalo.chu;
      trangThai.append(' Hoặc nhắn ', a, '.');
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (dangGui) return; // chặn bấm gửi hai lần
    var sai = O.filter(function (o) { return !kiemO(o); });
    if (sai.length) { sai[0].focus(); return; }
    var duLieu = { website: form.elements.website.value };
    O.forEach(function (o) { duLieu[o.name] = o.value.trim(); });
    trangThai.textContent = '';
    datDangGui(true);
    guiLienHe(duLieu).then(function () {
      document.getElementById('lh-cam-on-lien-lac').textContent = duLieu.lienLac;
      form.hidden = true; // dangGui giữ nguyên true: form đã xong, không gửi lại
      document.getElementById('lh-cam-on').hidden = false;
      document.getElementById('lh-cam-on-tieu-de').focus({ preventScroll: true });
    }, function (loi) {
      datDangGui(false);
      baoLoi(loi);
    });
  });
})();
