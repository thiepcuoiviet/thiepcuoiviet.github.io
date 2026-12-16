/* Bộ sưu tập thiệp ở trang bán hàng: chuyển động theo cuộn bằng GSAP + ScrollTrigger (CDN).
   - Màn hình lớn: ghim dải thiệp chạy ngang theo cuộn dọc.
   - Điện thoại: không ghim; dải thiệp vuốt ngang bằng cuộn gốc (CSS scroll-snap).
   - Giảm chuyển động hoặc không tải được GSAP: mọi thứ đứng yên, dải thiệp vẫn vuốt ngang được.
   Nghiêng thẻ theo con trỏ chỉ chạy với chuột trên màn hình rộng. */
(function () {
  var bst = document.getElementById('bo-suu-tap');
  if (!bst) return;
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nghiêng thẻ theo con trỏ ---------- */
  if (!GIAM && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) {
    bst.querySelectorAll('.bst-the-trong').forEach(function (the) {
      var raf = 0, mx = 0, my = 0;
      the.addEventListener('pointermove', function (e) {
        var r = the.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          the.style.setProperty('--ry', (mx * 8).toFixed(2) + 'deg');
          the.style.setProperty('--rx', (-my * 6).toFixed(2) + 'deg');
        });
      });
      the.addEventListener('pointerleave', function () {
        cancelAnimationFrame(raf); raf = 0;
        the.style.removeProperty('--rx'); the.style.removeProperty('--ry');
      });
    });
  }

  if (!window.gsap || !window.ScrollTrigger) return; // CDN lỗi: bản tĩnh
  gsap.registerPlugin(ScrollTrigger);
  var ray = bst.querySelector('.bst-ray'), hang = bst.querySelector('.bst-hang'), trienLam = bst.querySelector('.bst-trien-lam');
  var nenAnh = bst.querySelector('.bst-nen-anh'), nenSang = bst.querySelector('.bst-nen-sang');
  function quangDuong() { return Math.max(0, hang.scrollWidth - ray.clientWidth); } // dải thiệp phải chạy bao xa, đo theo nội dung thật
  function doanCuon() { return '+=' + Math.round(quangDuong() * 1.6); } // cuộn dọc dài hơn quãng chạy ngang cho dải thiệp trôi chậm

  var mm;
  function dung() {
    mm = gsap.matchMedia();
    mm.add({
      lon: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      nho: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
      giam: '(prefers-reduced-motion: reduce)'
    }, function (ctx) {
      var c = ctx.conditions;
      if (c.giam) return;

      /* 1. dải thiệp */
      gsap.from(bst.querySelectorAll('.bst-tl-dau > *'), { opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: trienLam, start: 'top 75%' } });

      /* 2. lời kết: chữ hiện dần, ảnh nền nhích gần lại rồi hoà vào nền trang */
      gsap.fromTo('.bst-ket-trong', { opacity: 0, y: 40, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.bst-ket', start: 'top 85%', end: 'top 40%', scrub: 0.6 } });
      if (c.lon) gsap.to(nenAnh, { scale: 1.14, ease: 'none', scrollTrigger: { trigger: '.bst-ket', start: 'top bottom', end: 'bottom bottom', scrub: true } });

      if (!c.lon) return;
      bst.classList.add('bst-ghim'); // đổi bố cục trước khi đo
      ray.removeAttribute('tabindex');
      var keo = gsap.to(hang, {
        x: function () { return -quangDuong(); }, ease: 'none',
        scrollTrigger: { trigger: trienLam, start: 'top top', end: doanCuon, pin: true, scrub: 0.8, invalidateOnRefresh: true }
      });
      // nền trôi chậm hơn dải thiệp (thị sai), vệt sáng lướt theo
      var cungNhip = { trigger: trienLam, start: 'top top', end: doanCuon, scrub: true, invalidateOnRefresh: true };
      gsap.to(nenAnh, { xPercent: -3, ease: 'none', scrollTrigger: cungNhip });
      gsap.to(nenSang, { xPercent: 28, ease: 'none', scrollTrigger: Object.assign({}, cungNhip) });

      // thẻ đã nằm trong màn hình hiện lần lượt từ trái sang khi mục vào khung; thẻ phía sau trượt từ trái vào chỗ khi dải chạy tới
      var dau = [];
      gsap.utils.toArray(bst.querySelectorAll('.bst-the')).forEach(function (li) {
        if (li.offsetLeft < ray.clientWidth * 0.8) { dau.push(li); return; }
        gsap.fromTo(li, { opacity: 0, x: -90, rotateY: -16, transformPerspective: 1000 }, {
          opacity: 1, x: 0, rotateY: 0, ease: 'power2.out',
          scrollTrigger: { trigger: li, containerAnimation: keo, start: 'left 100%', end: 'left 62%', scrub: 0.6 }
        });
      });
      gsap.from(dau, { opacity: 0, x: -70, rotateY: -14, transformPerspective: 1000, duration: 1.1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: trienLam, start: 'top 65%' } });

      // bàn phím: Tab tới thẻ đang khuất thì cuộn trang tới đúng chỗ dải thiệp đưa thẻ đó vào giữa
      function toiThe(e) {
        ray.scrollLeft = 0;
        var li = e.target.closest('.bst-the'), st = keo.scrollTrigger, d = quangDuong();
        if (!li || !d) return;
        var p = gsap.utils.clamp(0, 1, (li.offsetLeft + li.offsetWidth / 2 - ray.clientWidth / 2) / d);
        var y = st.start + p * (st.end - st.start);
        // chờ một khung hình: trình duyệt tự cuộn tới ô vừa focus sau sự kiện này, cuộn của mình phải đi sau
        requestAnimationFrame(function () { ray.scrollLeft = 0; if (Math.abs(scrollY - y) > 2) window.scrollTo(0, y); });
      }
      function giuRay() { ray.scrollLeft = 0; } // trình duyệt tự cuộn khung ẩn khi focus: trả về, chỉ GSAP được dịch dải thiệp
      ray.addEventListener('focusin', toiThe);
      ray.addEventListener('scroll', giuRay);
      return function () {
        bst.classList.remove('bst-ghim');
        ray.setAttribute('tabindex', '0');
        ray.removeEventListener('focusin', toiThe);
        ray.removeEventListener('scroll', giuRay);
      };
    });
  }
  dung();

  // đo lại khi ảnh và phông chữ tải xong (chiều rộng dải thiệp đổi theo)
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  // đổi chiều rộng cửa sổ: dựng lại để chia lại nhóm thẻ hiện sẵn / thẻ trượt vào
  var rongCu = innerWidth, hen = 0;
  window.addEventListener('resize', function () {
    if (innerWidth === rongCu) return; // thanh địa chỉ điện thoại co giãn chỉ đổi chiều cao
    rongCu = innerWidth;
    clearTimeout(hen);
    hen = setTimeout(function () { mm.revert(); dung(); ScrollTrigger.refresh(); }, 250);
  });
})();
