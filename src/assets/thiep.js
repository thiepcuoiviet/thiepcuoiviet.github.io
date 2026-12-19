/* Bộ hiển thị thiệp cưới — đọc cấu hình JSON và dựng toàn bộ trang.
   Nguồn dữ liệu: <script id="du-lieu-thiep" type="application/json"> (trang đã build)
   hoặc postMessage {loai:'thiep', duLieu} (trang soạn thiệp xem trước). */
(function () {
  'use strict';
  // mở trong khung điện thoại (trang bán hàng, xem trước): ẩn thanh cuộn, vẫn cuộn được
  if (window.self !== window.top) document.documentElement.classList.add('trong-khung');

  var MAU = {
    'song-hy':   { ten: 'Song Hỷ',     font: 'Charm:wght@400;700&family=Noto+Serif:ital,wght@0,400;0,600;1,400' },
    'toi-gian':  { ten: 'Tối Giản',    font: 'Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Be+Vietnam+Pro:wght@300;400;500' },
    'hoa-pastel':{ ten: 'Hoa Pastel',  font: 'Dancing+Script:wght@500;700&family=Nunito:wght@400;600;700' },
    'co-dien':   { ten: 'Cổ Điển',     font: 'Playfair+Display:ital,wght@0,400;0,600;1,400&family=Lora:ital,wght@0,400;0,500;1,400' },
    'hien-dai':  { ten: 'Hiện Đại',    font: 'Montserrat:wght@300;400;600;800&family=Be+Vietnam+Pro:wght@300;400;500' },
    'han-quoc':  { ten: 'Hàn Quốc',    font: 'Be+Vietnam+Pro:wght@300;400;500&family=Cormorant+Garamond:ital,wght@0,400;1,400' },
    'vuon-xanh': { ten: 'Vườn Xanh',   font: 'Lora:ital,wght@0,400;0,600;1,400&family=Dancing+Script:wght@500;700&family=Nunito:wght@400;600' },
    'dem-sao':   { ten: 'Đêm Sao',     font: 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Dancing+Script:wght@500;700&family=Be+Vietnam+Pro:wght@300;400' },
    'linh-lan':  { ten: 'Linh Lan',    font: 'Ephesis&family=Noto+Serif:ital,wght@0,400;0,600;1,400&family=Noto+Serif+Display:wght@400;500' },
    'do-do':     { ten: 'Đỏ Đô',       font: 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Imperial+Script&family=Noto+Serif:wght@400;600' },
    'xanh-reu':  { ten: 'Xanh Rêu',    font: 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif:wght@400;600&family=Great+Vibes' },
    'song-hac':  { ten: 'Song Hạc',    font: 'Noto+Serif+Display:ital,wght@0,400;0,600;1,400&family=Great+Vibes&family=Noto+Serif:wght@400;600' },
    'to-duyen':  { ten: 'Tơ Duyên',    font: 'Imperial+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif:wght@400;600' },
    'vuon-kinh': { ten: 'Vườn Kính',   font: 'Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Be+Vietnam+Pro:wght@300;400;500' },
    'mai-lan':   { ten: 'Mai Lan',     font: 'Alex+Brush&family=Noto+Serif+Display:ital,wght@0,400;0,500;1,400&family=Noto+Serif:wght@400;600' },
    'vong-hoa':  { ten: 'Vòng Hoa',    font: 'Great+Vibes&family=Bellota+Text:wght@400;700&family=Baloo+Paaji+2:wght@400;500' },
    'thu-moi':   { ten: 'Thư Mời',     font: 'Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500' },
    'anh-lon':   { ten: 'Ảnh Lớn',     font: 'Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Be+Vietnam+Pro:wght@300;400' }
  };
  /* phông chữ chọn thêm (đều có dấu tiếng Việt) */
  var FONT_TEN = {
    'great-vibes': ["'Great Vibes', cursive", 'Great+Vibes'], 'ephesis': ["'Ephesis', cursive", 'Ephesis'],
    'imperial-script': ["'Imperial Script', cursive", 'Imperial+Script'], 'pinyon-script': ["'Pinyon Script', cursive", 'Pinyon+Script'],
    'alex-brush': ["'Alex Brush', cursive", 'Alex+Brush'], 'allura': ["'Allura', cursive", 'Allura'],
    'dancing-script': ["'Dancing Script', cursive", 'Dancing+Script:wght@500;700'], 'charm': ["'Charm', cursive", 'Charm:wght@400;700'],
    'cormorant': ["'Cormorant Garamond', serif", 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400'],
    'playfair': ["'Playfair Display', serif", 'Playfair+Display:ital,wght@0,400;0,600;1,400'],
    'noto-serif-display': ["'Noto Serif Display', serif", 'Noto+Serif+Display:ital,wght@0,400;1,400'],
    'montserrat': ["'Montserrat', sans-serif", 'Montserrat:wght@400;700;800']
  };
  var FONT_CHU = {
    'be-vietnam-pro': ["'Be Vietnam Pro', sans-serif", 'Be+Vietnam+Pro:wght@300;400;600'], 'nunito': ["'Nunito', sans-serif", 'Nunito:wght@400;600'],
    'quicksand': ["'Quicksand', sans-serif", 'Quicksand:wght@400;600'], 'montserrat': ["'Montserrat', sans-serif", 'Montserrat:wght@300;400;600'],
    'lora': ["'Lora', serif", 'Lora:ital,wght@0,400;0,600;1,400'], 'noto-serif': ["'Noto Serif', serif", 'Noto+Serif:ital,wght@0,400;0,600;1,400'],
    'cormorant': ["'Cormorant Garamond', serif", 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400']
  };
  window.FONT_TEN = FONT_TEN; window.FONT_CHU = FONT_CHU;
  var ALBUM_THEO_MAU = { 'thu-moi': 'lech', 'anh-lon': 'nghieng', 'han-quoc': 'luoi', 'xanh-reu': 'xoay-3d', 'do-do': 'xoay-3d', 'song-hac': 'xoay-3d', 'to-duyen': 'polaroid', 'vuon-kinh': 'truot', 'mai-lan': 'xoay-3d', 'vong-hoa': 'luoi', 'linh-lan': 'truot', 'hien-dai': 'phim', 'hoa-pastel': 'so-le' };
  window.DANH_SACH_MAU = MAU;

  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var qs = new URLSearchParams(location.search);
  var LA_XEM_TRUOC = document.documentElement.hasAttribute('data-xem-truoc');
  var daMoThiep = qs.get('mo') === '1', nhac = null, henGio = null, cfgHienTai = null;

  /* ---------- tiện ích ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function docNgay(s) { // "2027-01-17T10:00" theo giờ Việt Nam
    if (!s) return null;
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/);
    if (!m) return null;
    return { y: +m[1], mo: +m[2], d: +m[3], h: m[4] ? +m[4] : 0, mi: m[5] ? +m[5] : 0,
      ms: Date.UTC(+m[1], +m[2] - 1, +m[3], (m[4] ? +m[4] : 0) - 7, m[5] ? +m[5] : 0) };
  }
  function thuTrongTuan(t) { return THU[new Date(Date.UTC(t.y, t.mo - 1, t.d)).getUTCDay()]; }
  function amLich(t, ghiDe) {
    if (ghiDe) return ghiDe;
    if (!t || !window.AmLich) return '';
    var a = AmLich.solarToLunar(t.d, t.mo, t.y, 7);
    return 'Tức ngày ' + hai(a.ngay) + ' tháng ' + hai(a.thang) + (a.nhuan ? ' (nhuận)' : '') +
      ' năm ' + AmLich.namCanChi(a.nam);
  }
  var banThu = false; // thiệp đang dùng thử: chưa dùng được link mời theo tên khách
  function tenKhach() {
    if (banThu) return '';
    var k = (qs.get('khach') || qs.get('k') || '').trim().replace(/\s+/g, ' ');
    return k.slice(0, 80);
  }
  function linkBanDo(sk) {
    if (sk.banDo) return sk.banDo;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([sk.diaDiem, sk.diaChi].filter(Boolean).join(', '));
  }
  function linkLich(sk, cfg) {
    var t = docNgay(sk.thoiGian); if (!t) return '';
    function f(ms) { var d = new Date(ms); return d.getUTCFullYear() + hai(d.getUTCMonth() + 1) + hai(d.getUTCDate()) + 'T' + hai(d.getUTCHours()) + hai(d.getUTCMinutes()) + '00Z'; }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(sk.ten + ' — ' + cfg.chuRe.ten + ' & ' + cfg.coDau.ten) +
      '&dates=' + f(t.ms) + '/' + f(t.ms + 3 * 3600e3) +
      '&location=' + encodeURIComponent([sk.diaDiem, sk.diaChi].filter(Boolean).join(', '));
  }
  function suKienChinh(cfg) {
    var ds = cfg.suKien || [];
    for (var i = 0; i < ds.length; i++) if (ds[i].chinh) return ds[i];
    return ds[ds.length - 1] || null;
  }
  function apiUrl(cfg) { return (cfg.apiUrl || (window.CAU_HINH && CAU_HINH.apiUrl) || '').trim(); }

  /* ---------- trang trí theo mẫu ---------- */
  // hoa 5 cánh có khía ở đầu cánh (như hoa đào), lớp cánh trong sáng hơn, nhuỵ sợi
  var HOA = (function () {
    var canh = 'M60 60C45 51 40 31 49 17C53 22 57 22 60 15C63 22 67 22 71 17C80 31 75 51 60 60Z', h = '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="hoa">', i;
    for (i = 0; i < 5; i++) h += '<path d="' + canh + '" transform="rotate(' + i * 72 + ' 60 60)"/>';
    h += '</g><g class="hoa-sang">';
    for (i = 0; i < 5; i++) h += '<path d="' + canh + '" transform="rotate(' + (i * 72 + 36) + ' 60 60) translate(60 60) scale(.5) translate(-60 -60)"/>';
    h += '</g><g class="nhuy-soi">';
    for (i = 0; i < 10; i++) { var g = i * 36 * Math.PI / 180, d = i % 2 ? 13 : 17; h += '<path d="M60 60L' + (60 + Math.sin(g) * d).toFixed(1) + ' ' + (60 - Math.cos(g) * d).toFixed(1) + '"/><circle cx="' + (60 + Math.sin(g) * d).toFixed(1) + '" cy="' + (60 - Math.cos(g) * d).toFixed(1) + '" r="1.8"/>'; }
    return h + '</g><circle class="nhuy" cx="60" cy="60" r="6"/></svg>';
  })();
  // cành lá: lá nhọn có gân giữa, hai sắc xanh, lá nhỏ dần về ngọn
  var LA = (function () {
    var h = '<svg viewBox="0 0 120 60" aria-hidden="true"><path class="cuong" d="M4 56C40 40 80 30 116 6"/>';
    [[20, 47, -150, 1, 'la'], [30, 43, -10, .95, 'la la-dam'], [46, 37, -160, .9, 'la la-dam'], [56, 32, -15, .9, 'la'], [72, 26, -165, .8, 'la'],
     [82, 21, -20, .78, 'la la-dam'], [96, 14, -170, .66, 'la la-dam'], [104, 11, -25, .6, 'la'], [114, 6, -45, .55, 'la']].forEach(function (p) {
      h += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')"><path class="' + p[4] + '" d="M0 0C6 -8 20 -9 28 0C20 8 6 8 0 0Z"/><path class="la-gan" d="M2 0C10 -1 18 -1 25 0"/></g>';
    });
    return h + '</svg>';
  })();
  var LA_NGAN = (function () { // nhánh lá đối xứng hai bên, nụ vàng ở giữa (đường phân cách Vườn Xanh)
    var la = 'M0 0C4 -5.5 12 -6.5 18 -1C12 3 4 3 0 0Z';
    var nua = [[70, 17, 198, 1, 'la-dam'], [61, 16.2, 158, .95, ''], [50, 15.4, 200, .9, ''], [40, 15.2, 160, .85, 'la-dam'], [29, 15.8, 202, .75, ''], [19, 16.8, 165, .65, 'la-dam']]
      .map(function (p) { return '<path class="la ' + p[4] + '" d="' + la + '" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(' + p[3] + ')"/>'; }).join('');
    var nhanh = '<path class="cuong" style="stroke-width:1.1" d="M78 18C64 17.5 50 14.8 36 15.2C26 15.5 17 17.5 8 17"/>' + nua;
    return '<svg viewBox="0 0 160 32" aria-hidden="true">' + nhanh + '<g transform="matrix(-1 0 0 1 160 0)">' + nhanh + '</g>' +
      '<circle cx="80" cy="18" r="3.2" fill="var(--nhan2)"/><circle cx="80" cy="18" r="1.3" fill="#f3ead2"/>' +
      '<circle cx="74.5" cy="13" r="1.4" fill="var(--nhan2)" opacity=".7"/><circle cx="85.5" cy="13" r="1.4" fill="var(--nhan2)" opacity=".7"/></svg>';
  })();
  var HOA_VAN = '<svg viewBox="0 0 200 24" aria-hidden="true"><path d="M2 12 H76 M124 12 H198" class="net"/>' +
    '<path d="M100 2 L110 12 L100 22 L90 12 Z M80 12 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M112 12 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0" class="khoi"/></svg>';
  // phân cách Cổ Điển: búp sen giữa, hai cuộn mây, đường mảnh có chấm đầu
  var HOA_VAN_CD = '<svg viewBox="0 0 240 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 15H86M154 15H228"/><circle cx="7" cy="15" r="1.7" fill="currentColor" stroke="none"/><circle cx="233" cy="15" r="1.7" fill="currentColor" stroke="none"/>' +
    '<path d="M86 15C93 15 96 9 101.5 9C106 9 107.5 14 104 15.8C101.5 17 99.5 15 101 13.4"/><path d="M154 15C147 15 144 9 138.5 9C134 9 132.5 14 136 15.8C138.5 17 140.5 15 139 13.4"/>' +
    '<path d="M120 3.5C125.5 9 126.5 16 120 22.5C113.5 16 114.5 9 120 3.5Z" fill="currentColor" fill-opacity=".16"/>' +
    '<path d="M120 22.5C112 21.5 107.5 17 106.5 11.5C113 12 117.5 15.5 120 22.5ZM120 22.5C128 21.5 132.5 17 133.5 11.5C127 12 122.5 15.5 120 22.5Z"/><path d="M116.5 26.5H123.5"/></svg>';
  var SAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z"/></svg>';

  /* nhánh linh lan, cụm hoa hồng, vòng lá monogram — tự vẽ bằng SVG */
  function canhLinhLan() {
    var chuong = [[146, 64], [140, 79], [134, 94], [128, 110], [123, 126], [56, 92], [64, 106], [72, 121], [79, 137], [85, 153]].map(function (p, i) {
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + (1.15 - (i % 5) * .05) + ')"><path class="ll-cuong" d="M0 -2q3 5 0 9"/>' +
        '<path class="ll-chuong" d="M-6 9q6-11 12 0q-1 5-2.5 3.5q-1.2 3.5-3.5 1.2q-2.3 2.3-3.5-1.2q-1.5 1.5-2.5-3.5z"/></g>';
    }).join('');
    return '<svg class="canh-ll" viewBox="0 0 200 260" aria-hidden="true">' +
      '<path class="ll-la" d="M96 250C70 190 64 120 104 28C86 110 92 180 112 250Z"/>' +
      '<path class="ll-la ll-la2" d="M110 248C132 190 160 142 196 112C160 152 140 202 120 252Z"/>' +
      '<path class="ll-la ll-la2" d="M92 246C70 212 40 182 6 170C44 192 66 218 84 252Z"/>' +
      '<path class="ll-cuong" d="M104 236C104 170 116 112 150 58"/><path class="ll-cuong" d="M100 236C96 180 84 132 52 84"/>' + chuong +
      '<path class="ll-no" d="M100 200C80 184 60 190 69 204C76 213 92 207 100 200ZM100 200C120 184 140 190 131 204C124 213 108 207 100 200Z"/>' +
      '<path class="ll-no" d="M100 200C96 220 88 236 77 253L88 248L92 257C98 238 102 220 100 200Z"/><path class="ll-no" d="M100 200C106 222 116 236 129 251L118 248L114 257C106 240 102 222 100 200Z"/>' +
      '<circle class="ll-no-giua" cx="100" cy="201" r="5"/></svg>';
  }
  /* cành hoa trắng nhỏ (Vườn Kính) */
  function canhHoaTrang(lat) {
    var cum = function (x, y, n, r) {
      var h = '';
      for (var i = 0; i < n; i++) { var g = i * 2.4, d = r * Math.sqrt((i + .5) / n); h += '<circle cx="' + (x + d * Math.cos(g)).toFixed(1) + '" cy="' + (y + d * Math.sin(g)).toFixed(1) + '" r="' + (2.2 + (i % 3) * .6) + '"/>'; }
      return h;
    };
    return '<svg class="hoa-trang" viewBox="0 0 120 120" aria-hidden="true"' + (lat ? ' style="transform:scale(-1,-1)"' : '') + '>' +
      '<g fill="none" stroke="#7d9670" stroke-width="1.1" stroke-linecap="round"><path d="M2 2C30 18 50 30 70 52M2 2C20 30 30 52 34 84M18 14C40 10 70 12 96 22M40 38C52 30 62 26 80 30M24 40C14 52 10 66 12 86"/></g>' +
      '<g fill="#a9bf98"><ellipse cx="56" cy="36" rx="9" ry="3.2" transform="rotate(30 56 36)"/><ellipse cx="28" cy="58" rx="9" ry="3" transform="rotate(70 28 58)"/><ellipse cx="66" cy="18" rx="8" ry="2.8" transform="rotate(-8 66 18)"/></g>' +
      '<g fill="#fff" stroke="#e7ece0" stroke-width=".6">' + cum(72, 54, 9, 9) + cum(34, 86, 8, 8) + cum(98, 23, 8, 8) + cum(82, 31, 6, 6) + cum(12, 88, 6, 6) + '</g>' +
      '<g fill="#e9d38f">' + '<circle cx="72" cy="54" r="1.4"/><circle cx="34" cy="86" r="1.3"/><circle cx="98" cy="23" r="1.3"/>' + '</g></svg>';
  }
  /* khung cửa vòm nhà kính đặt trên ảnh: viền ngoài + viền trong mảnh; song cửa chỉ ở ô kính chân cửa nên không cắt qua mặt người */
  function khungVom() {
    return '<svg class="khung-vom" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round">' +
      '<path class="kv-vien" d="M4 398V150A146 146 0 0 1 296 150V398Z"/>' +
      '<path class="kv-vien-trong" d="M15 387V150A135 135 0 0 1 285 150V387Z"/>' +
      '<path class="kv-nan" d="M4 312H296M100 312V398M200 312V398"/></g></svg>';
  }
  /* cành mai và hoa lan (Mai Lan) */
  function canhMai(lat) {
    var bong = function (x, y, r, mau) {
      var h = '<g transform="translate(' + x + ' ' + y + ')">';
      for (var i = 0; i < 5; i++) h += '<ellipse cx="0" cy="' + (-r * .62) + '" rx="' + (r * .46) + '" ry="' + (r * .58) + '" fill="' + mau + '" transform="rotate(' + (i * 72) + ')"/>';
      return h + '<circle r="' + (r * .26) + '" fill="#f6d77d"/><g stroke="#f6d77d" stroke-width=".7">' +
        [0, 60, 120, 180, 240, 300].map(function (a) { return '<path d="M0 0L0 ' + (-r * .55) + '" transform="rotate(' + a + ')"/>'; }).join('') + '</g></g>';
    };
    return '<svg class="canh-mai" viewBox="0 0 170 120" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<g fill="none" stroke="#4b2a20" stroke-linecap="round"><path stroke-width="5" d="M-4 8C30 14 52 30 74 52S120 84 168 88"/><path stroke-width="3" d="M52 32C60 18 74 10 92 8M96 66C104 56 118 50 134 50M74 52C70 70 72 86 80 104"/><path stroke-width="1.8" d="M120 80C128 92 132 104 130 116M30 18C34 8 42 2 52 0"/></g>' +
      bong(92, 9, 12, '#e8a1ad') + bong(56, 36, 10, '#d7677c') + bong(134, 50, 11, '#e8a1ad') + bong(80, 102, 10, '#d7677c') + bong(160, 88, 9, '#efc0c8') +
      '<g fill="#c94a62"><circle cx="112" cy="74" r="3.6"/><circle cx="128" cy="113" r="3"/><circle cx="44" cy="4" r="3"/><circle cx="24" cy="10" r="2.6"/></g></svg>';
  }
  function hoaLan(lat) {
    var canh = function (rot, rx, ry, mau) { return '<ellipse cx="0" cy="' + (-ry) + '" rx="' + rx + '" ry="' + ry + '" fill="' + mau + '" transform="rotate(' + rot + ')"/>'; };
    var bong = function (x, y, k) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + canh(0, 7, 17, '#d9879c') + canh(125, 7, 17, '#d9879c') + canh(235, 7, 17, '#d9879c') +
        canh(62, 11, 15, '#c45a78') + canh(298, 11, 15, '#c45a78') + '<path d="M-7 4C-8 16 8 16 7 4C4 9-4 9-7 4Z" fill="#7d1a33"/><circle cy="-1" r="3" fill="#f3d37a"/></g>';
    };
    return '<svg class="hoa-lan" viewBox="0 0 130 130" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<g fill="#3f5a36"><path d="M122 124C94 118 64 102 40 78C70 94 100 104 124 112C129 115 129 122 122 124Z"/><path d="M124 124C110 104 99 80 96 50C108 76 119 94 127 108C130 114 129 121 124 124Z" opacity=".8"/></g>' +
      '<path d="M122 112C112 84 96 64 74 50" fill="none" stroke="#5b6b3a" stroke-width="2"/>' +
      bong(74, 52, 1.05) + bong(100, 76, .9) + bong(52, 34, .7) + '</svg>';
  }
  /* vòng hoa màu nước quanh ảnh tròn (Vòng Hoa): mẫu đơn kem, hồng tím, hồng đào, nhánh lá xanh xám */
  var VH_MAU = { kem: ['#f6f2e4', '#ddd6bd', '#b88f74'], tim: ['#e3b5d2', '#bf86b0', '#a8698f'], dao: ['#f8e1bd', '#e6bf8e', '#d4a26b'] };
  function vhMauDon(x, y, k, m) {
    var c = VH_MAU[m || 'kem'], h = '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k + ')">';
    for (var i = 0; i < 8; i++) h += '<ellipse cy="-9" rx="8.5" ry="11" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width=".7" opacity=".93" transform="rotate(' + (i * 45 + 12) + ')"/>';
    for (var j = 0; j < 5; j++) h += '<ellipse cy="-5" rx="5" ry="7" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width=".6" transform="rotate(' + (j * 72) + ')"/>';
    return h + '<circle r="2.6" fill="' + c[2] + '" opacity=".8"/></g>';
  }
  function vhHong(x, y, k, m) { // hoa hồng nhìn từ trên: 5 cánh ngoài gợn mép, 3 cánh trong khum xoáy quanh nụ
    var c = VH_MAU[m || 'tim'], i, h = '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (k * .88).toFixed(3) + ')" stroke-linecap="round">';
    for (i = 0; i < 5; i++) h += '<path d="M0 -2C-7 -4 -12 -10 -9 -16C-6 -20 -2 -18 0 -20C2 -18 6 -20 9 -16C12 -10 7 -4 0 -2Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width=".6" transform="rotate(' + (i * 72 + 18) + ')"/>';
    h += '<circle r="9" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width=".6"/>';
    for (i = 0; i < 3; i++) h += '<path d="M-7 1.5C-7.5 -4.5 -2.5 -8 2.5 -7.2C-1 -5.6 -3.6 -2.4 -3.4 2.6C-4.6 2.8 -6 2.4 -7 1.5Z" fill="' + c[1] + '" opacity=".55" transform="rotate(' + (i * 120) + ')"/>';
    h += '<circle r="3.2" fill="' + c[1] + '" opacity=".75"/><path d="M-1.6 .4C-1.4 -1.2 .6 -1.8 1.6 -.6" fill="none" stroke="' + c[2] + '" stroke-width=".7" opacity=".8"/>';
    return h + '</g>';
  }
  function vhLa(x, y, goc, k, mau) {
    var h = '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + goc + ') scale(' + (k || 1) + ')" fill="' + (mau || '#a7c3b8') + '" opacity=".88">' +
      '<path d="M0 0L30 0" stroke="#8aa99d" stroke-width="1" fill="none"/>';
    [[8, -1, -38], [8, 1, 38], [17, -1, -34], [17, 1, 34], [26, 0, 0]].forEach(function (p) {
      h += '<ellipse cx="' + (p[0] + 4) + '" cy="' + (p[1] * 5) + '" rx="6.5" ry="2.6" transform="rotate(' + p[2] + ' ' + p[0] + ' 0)"/>';
    });
    return h + '</g>';
  }
  function vongHoa() {
    var R = 120, d = function (g, lech) { var r = g * Math.PI / 180, rr = R + (lech || 0); return [150 + rr * Math.cos(r), 150 + rr * Math.sin(r)]; };
    var o = '', p;
    var ds = [ // [góc, lệch tâm, loại, cỡ, màu] — cung trên (-150°..-30°) chỉ có lá mảnh ở ngoài vòng: không che đầu người trong ảnh
      [-128, 10, 'la', .8, 210], [-52, 10, 'la', .8, -30],
      [-14, 10, 'la', .9, 60], [130, 8, 'la', .9, 150], [168, 12, 'la', 1, 200], [58, 10, 'la', .8, -10],
      [-158, 8, 'hong', 1.15, 'tim'], [-142, 16, 'hong', .8, 'dao'], [-176, 6, 'don', 1.3],
      [-30, 14, 'hong', 1, 'tim'], [-8, 8, 'don', 1.3], [14, 6, 'don', 1.45],
      [40, 6, 'hong', 1.3, 'dao'], [62, 10, 'hong', .95, 'dao'], [86, 6, 'hong', 1.35, 'tim'],
      [108, 6, 'don', 1.35], [126, 2, 'don', 1.05], [152, 6, 'hong', 1.1, 'dao'], [170, 4, 'don', 1.4]
    ];
    ds.forEach(function (f) {
      p = d(f[0], f[1]);
      o += f[2] === 'la' ? vhLa(p[0], p[1], f[4], f[3], f[0] % 3 ? '#a7c3b8' : '#b5c99a')
        : f[2] === 'don' ? vhMauDon(p[0], p[1], f[3]) : vhHong(p[0], p[1], f[3], f[4]);
    });
    return '<svg class="vong-hoa" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="' + R + '" fill="none" stroke="#cdb9c0" stroke-width=".8"/>' + o + '</svg>';
  }
  function nhanhHoa(lat) { // nhánh hoa nhỏ cho đường phân cách và góc bìa
    return '<svg class="nhanh-hoa" viewBox="0 0 120 60" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      vhLa(58, 34, 200, .9) + vhLa(62, 30, -20, 1, '#b5c99a') + vhLa(60, 36, 150, .7) +
      vhMauDon(48, 30, .95) + vhHong(72, 30, .85, 'tim') + vhHong(60, 42, .55, 'dao') + '</svg>';
  }
  function cumHoaHong(lat) {
    function hong(x, y, r, lop) { // hoa hồng nhìn từ trên: cánh ngoài, cánh giữa sáng hơn, nụ xoắn ở tâm
      var h = '<g transform="translate(' + x + ' ' + y + ')" class="hh-' + lop + '"><circle r="' + (r * .92) + '"/>', k;
      for (k = 0; k < 6; k++) h += '<ellipse class="hh-canh" cx="0" cy="' + (-r * .48) + '" rx="' + (r * .56) + '" ry="' + (r * .5) + '" transform="rotate(' + (k * 60 + 15) + ')"/>';
      for (k = 0; k < 4; k++) h += '<ellipse class="hh-canh hh-giua" cx="0" cy="' + (-r * .26) + '" rx="' + (r * .4) + '" ry="' + (r * .34) + '" transform="rotate(' + (k * 90 + 40) + ')"/>';
      var f = function (n) { return (n * r).toFixed(2); }; // nụ hồng cuộn: xoắn ốc liền nét nở dần
      return h + '<path class="hh-xoan" d="M' + f(.03) + ' ' + f(-.02) + 'a' + f(.06) + ' ' + f(.06) + ' 0 0 1 ' + f(-.12) + ' 0a' + f(.11) + ' ' + f(.11) + ' 0 0 1 ' + f(.22) + ' 0a' + f(.17) + ' ' + f(.17) + ' 0 0 1 ' + f(-.33) + ' ' + f(.02) + 'a' + f(.24) + ' ' + f(.24) + ' 0 0 1 ' + f(.46) + ' ' + f(-.03) + 'a' + f(.3) + ' ' + f(.3) + ' 0 0 1 ' + f(-.5) + ' ' + f(.12) + '"/></g>';
    }
    var la = [[34, 96, -40], [70, 120, 30], [22, 60, -70], [86, 74, 50], [52, 140, 10]].map(function (p) {
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><path class="hh-la" d="M-17 0C-9 -8 9 -8 17 0C9 8 -9 8 -17 0Z"/><path class="hh-gan" d="M-14 0H14"/></g>';
    }).join('');
    var qua = [[80, 20], [86, 30], [74, 30], [92, 14], [70, 12]].map(function (p) { return '<circle class="hh-qua" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; }).join('');
    return '<svg class="cum-hong" viewBox="0 0 120 160" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path class="hh-cuong" d="M58 150C56 110 64 70 82 26M64 96C72 70 84 50 92 16M60 80C54 60 60 30 70 14"/>' + qua + la +
      hong(48, 92, 20, 'dam') + hong(76, 110, 15, 'nhat') + hong(40, 128, 13, 'dam') + hong(70, 70, 11, 'kem') + '</svg>';
  }
  /* đôi hạc, mây lành, sợi chỉ đỏ, nút đồng tâm — tự vẽ */
  /* hạc đang bay (hướng sang phải): cánh xoè từng lông vũ xếp lớp, đầu cánh và đuôi sẫm, mào đỏ */
  function hac(lat) {
    function long(x, y, goc, dai, rong, lop) { // một lông vũ, gốc tại (x, y), mũi hướng lên rồi xoay theo góc
      var d = 'M0 0C' + rong + ' ' + (-dai * .28) + ' ' + (rong * .78) + ' ' + (-dai * .86) + ' 0 ' + (-dai) +
        'C' + (-rong * .78) + ' ' + (-dai * .86) + ' ' + (-rong) + ' ' + (-dai * .28) + ' 0 0Z';
      return '<path class="' + lop + '" transform="translate(' + x + ' ' + y + ') rotate(' + goc + ')" d="' + d + '"/>';
    }
    var sau = '', truoc = '', i;
    // cánh xa (sau thân, nhạt hơn), dựng chếch về phía trước
    for (i = 0; i < 7; i++) sau += long(88, 55, 22 - i * 7, 44 - i * 2.6, 4.6, i < 3 ? 'hac-mut hac-xa' : 'hac-long-vu hac-xa');
    // cánh gần dựng lên: lông bay dài, mút sẫm ở đỉnh cánh; lông ngắn dần về phía sau
    for (i = 0; i < 10; i++) truoc += long(82, 57, 6 - i * 7.5, 66 - i * 3.8, 5.2, i < 4 ? 'hac-mut' : 'hac-long-vu');
    // lông phủ ở vai
    for (i = 0; i < 6; i++) truoc += long(84, 58, -8 - i * 10, 27 - i * 1.6, 6.2, 'hac-phu');
    return '<svg class="hac-svg" viewBox="0 -14 170 134" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      sau +
      '<path class="hac-chan" d="M74 70L36 96M80 71L44 101M36 96l-6 1M36 96l-4 4M44 101l-6 1M44 101l-4 4"/>' +
      '<path class="hac-mut hac-duoi" d="M62 64C50 58 38 60 28 66C40 66 50 66 60 68ZM61 67C49 66 38 70 30 78C42 75 52 72 62 70ZM63 69C54 72 47 79 44 87C52 82 59 77 66 72Z"/>' +
      '<path class="hac-than" d="M58 66C66 54 92 51 106 57C111 59 110 66 103 68C90 74 70 74 58 66Z"/>' +
      truoc +
      '<path class="hac-co" d="M103 59C114 55 120 47 124 39C127 33 131 29 137 29"/>' +
      '<path class="hac-co-den" d="M117 51C121 46 123 42 125 37C127 33 130 30 134 29.3"/>' +
      '<ellipse class="hac-than" cx="139" cy="29.5" rx="5.2" ry="4.4"/>' +
      '<path class="hac-mo" d="M143.5 28.2L166 33.5L143.6 31.8Z"/>' +
      '<circle class="hac-mao" cx="139.5" cy="25.6" r="2.6"/><circle class="hac-mat" cx="141" cy="28.6" r=".9"/></svg>';
  }
  /* mây lành: các đám tròn có vân xoắn, đuôi mây vắt ngang */
  function may(lat) {
    function xoan(cx, cy, r) { // vân xoắn ốc trong đám mây
      return 'M' + (cx + r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 0 0 ' + (cx - r) + ' ' + cy +
        'A' + (r * .7) + ' ' + (r * .7) + ' 0 0 0 ' + (cx + r * .4) + ' ' + cy +
        'A' + (r * .3) + ' ' + (r * .3) + ' 0 0 0 ' + (cx - r * .2) + ' ' + cy;
    }
    var nen = 'M44 47C34 47 30 39 36 34C38 26 47 23 53 27C55 16 67 9 78 13C86 6 101 9 104 19C112 16 122 21 122 29C130 29 135 35 133 41C132 45 128 47 124 47Z';
    var van = xoan(52, 36, 7.5) + xoan(77, 27, 10) + xoan(101, 31, 8) + xoan(121, 39, 5.5);
    return '<svg class="may-svg" viewBox="0 0 170 56" aria-hidden="true"' + (lat ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path class="may-duoi" d="M44 47C30 49 20 43 11 46C5 48 5 53 10 53C14 53 15 49 12 48M124 47C138 49 149 42 159 45C164 47 164 51 160 51"/>' +
      '<path class="may-nen" d="' + nen + '"/><path class="may-van" d="' + van + '"/></svg>';
  }
  function nutDongTam() {
    return '<g class="nut-dt"><g transform="rotate(45)"><rect x="-9" y="-9" width="18" height="18" rx="3"/><path d="M-9 -3H9M-9 3H9M-3 -9V9M3 -9V9"/></g>' +
      '<circle cx="0" cy="-17" r="4.5"/><circle cx="17" cy="0" r="4.5"/><circle cx="-17" cy="0" r="4.5"/>' +
      '<path d="M0 14V22M-4 22H4L5 40H-5Z" class="tua"/></g>';
  }
  function soiChi(cls) {
    return '<svg class="' + (cls || 'to-chi') + '" viewBox="0 0 300 130" aria-hidden="true"><path class="chi" pathLength="1" d="M4 24C70 18 96 104 150 62C204 20 230 108 296 104"/>' +
      '<g transform="translate(150 62)">' + nutDongTam() + '</g></svg>';
  }

  function chuDau(ten) { var t = String(ten || '').trim().split(/\s+/).pop() || ''; return t.charAt(0).toUpperCase(); }
  function monogram(cfg) { // vòng nguyệt quế hai nhánh gặp nhau ở chân, chữ cái đầu đặt chéo, nét mảnh ngăn giữa (không chồng chữ)
    var R = 47;
    function nhanh(lat) {
      var d = function (g) { var r = g * Math.PI / 180, x = 60 + R * Math.cos(r); return [lat ? 120 - x : x, 60 + R * Math.sin(r)]; };
      var a = d(100), b = d(-58), h = '<path class="mono-canh" d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'A' + R + ' ' + R + ' 0 0 ' + (lat ? 1 : 0) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + '"/>';
      for (var i = 0, g = 92; g > -56; g -= 15, i++) {
        var p = d(g), huong = lat ? 270 - g : g - 90, le = i % 2 ? 1 : -1;
        h += '<path class="mono-la" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + (huong + le * (lat ? -34 : 34)).toFixed(1) + ') scale(' + (1 - i * .035).toFixed(2) + ')" d="M0 0C3 -3.2 9 -3.4 13 0C9 3.4 3 3.2 0 0Z"/>';
      }
      return h;
    }
    return '<div class="mono" aria-hidden="true"><svg viewBox="0 0 120 120">' + nhanh(false) + nhanh(true) + '<circle class="mono-qua" cx="60" cy="108" r="1.8"/></svg>' +
      '<span class="mono-1">' + esc(chuDau(cfg.chuRe.ten)) + '</span><span class="mono-2">' + esc(chuDau(cfg.coDau.ten)) + '</span></div>';
  }

  function ngan(mau) { // đường phân cách giữa các phần
    switch (mau) {
      case 'song-hy': return '<div class="ngan"><span class="hy">囍</span></div>';
      case 'hoa-pastel': return '<div class="ngan ngan-hoa">' + HOA + '</div>';
      case 'vuon-xanh': return '<div class="ngan ngan-la">' + LA_NGAN + '</div>';
      case 'dem-sao': return '<div class="ngan ngan-sao">' + SAO + SAO + SAO + '</div>';
      case 'co-dien': return '<div class="ngan ngan-cd">' + HOA_VAN_CD + '</div>';
      case 'linh-lan': case 'xanh-reu': return '<div class="ngan ngan-van">' + HOA_VAN + '</div>';
      case 'do-do': return '<div class="ngan ngan-tim"><span></span>♥<span></span></div>';
      case 'song-hac': return '<div class="ngan ngan-may">' + may() + '</div>';
      case 'to-duyen': return '<div class="ngan ngan-chi"><svg viewBox="0 0 200 40" aria-hidden="true"><path class="chi" pathLength="1" d="M4 22C40 6 70 36 100 20C130 4 160 34 196 18"/><g transform="translate(100 20) scale(.55)">' + nutDongTam() + '</g></svg></div>';
      case 'vuon-kinh': return '<div class="ngan ngan-vk"><span></span>' + canhHoaTrang() + '<span></span></div>';
      case 'mai-lan': return '<div class="ngan ngan-ml"><span></span><svg viewBox="-12 -12 24 24" aria-hidden="true">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cy="-6" rx="4.4" ry="5.6" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="2.6" fill="#f6d77d"/></svg><span></span></div>';
      case 'vong-hoa': return '<div class="ngan ngan-vh"><span></span>' + nhanhHoa() + '<span></span></div>';
      case 'thu-moi': return '<div class="ngan ngan-tm"><span></span>' + lilyNgang() + '<span></span></div>';
      case 'anh-lon': return '<div class="ngan ngan-al"><span></span><i>&amp;</i><span></span></div>';
      default: return '<div class="ngan"><span></span></div>';
    }
  }
  function trangTriBia(mau) {
    switch (mau) {
      case 'song-hy': return '<div class="tt-goc tt-tl"></div><div class="tt-goc tt-tr"></div><div class="tt-goc tt-bl"></div><div class="tt-goc tt-br"></div><div class="tt-hy">囍</div>';
      case 'hoa-pastel': return '<div class="tt-hoa tt-hoa1">' + HOA + '</div><div class="tt-hoa tt-hoa2">' + HOA + '</div><div class="tt-hoa tt-hoa3">' + HOA + '</div>';
      case 'vuon-xanh': return '<div class="tt-la tt-la1">' + LA + '</div><div class="tt-la tt-la2">' + LA + '</div>';
      case 'dem-sao': return '<div class="tt-sao">' + new Array(14).join(SAO) + '</div>';
      case 'co-dien': return '<div class="tt-khung"></div>';
      case 'han-quoc': return '<div class="tt-vom"></div>';
      case 'song-hac': return '<div class="tt-trang"></div><div class="tt-hac tt-hac-trai">' + hac() + '</div><div class="tt-hac tt-hac-phai">' + hac(true) + '</div>' +
        '<div class="tt-may tt-may-trai">' + may() + '</div><div class="tt-may tt-may-phai">' + may(true) + '</div><div class="tt-goc tt-tl"></div><div class="tt-goc tt-tr"></div><div class="tt-goc tt-bl"></div><div class="tt-goc tt-br"></div>';
      case 'toi-gian': return '<div class="tt-khung-manh"></div>';
      case 'vuon-kinh': return '<div class="vk-mo vk-mo1"></div><div class="vk-mo vk-mo2"></div><div class="vk-mo vk-mo3"></div><div class="vk-mo vk-mo4"></div><div class="vk-mo vk-mo5"></div>';
      case 'mai-lan': return '<div class="ml-sang"></div><div class="ml-mai ml-mai-tren">' + canhMai() + '</div><div class="ml-mai ml-mai-duoi">' + canhMai(true) + '</div>';
      case 'vong-hoa': return ''; // nhánh hoa góc đặt trong thẻ (phanBia), không để thẻ phủ mờ
      case 'thu-moi': return '<div class="tm-goc tm-goc-trai">' + canhLily() + '</div><div class="tm-goc tm-goc-phai">' + canhLily(true) + '</div>';
      case 'anh-lon': return '<div class="tt-khung-manh"></div>';
      default: return '';
    }
  }

  /* cành hoa lily nét bút mảnh: thân cong, ba bông chuông, hai lá dài (vẽ bằng nét, không tô) */
  function canhLily(lat, nho) {
    var bong = function (x, y, g) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ')"><path d="M0 0C-5 2 -7 9 -6 14C-3 12 -1 13 0 15C1 13 3 12 6 14C7 9 5 2 0 0Z"/><path d="M0 0V-6" class="lily-cuong"/></g>';
    };
    return '<svg class="lily' + (lat ? ' lily-lat' : '') + '" viewBox="0 0 90 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M18 118C26 92 34 64 52 40C60 29 70 22 80 18"/>' +
      (nho ? '' : '<path d="M20 116C10 96 8 74 16 54C22 70 24 92 20 116Z"/><path d="M24 116C36 100 50 90 66 86C56 98 42 108 24 116Z"/>') +
      bong(44, 52, -20) + bong(58, 34, -40) + bong(71, 25, -62) +
      '<path d="M36 64C40 62 44 60 44 52M50 46C54 42 56 40 58 34M64 30C66 28 68 27 71 25" class="lily-cuong"/></g></svg>';
  }

  function lilyNgang() { // cành linh lan nằm ngang, chuông rủ xuống — đường phân cách Thư Mời
    function chuong(x, y, k) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 0Q1.6 2.6 .6 5.2"/>' +
        '<path d="M-3.6 10.2C-4.4 6.6 -2.4 5 .6 5C3.6 5 5.4 6.6 4.8 10.2C4 9.4 3.4 10.8 2.6 10C2 11.2 .8 11.2 .4 10.1C-.2 11.2 -1.6 11 -2 10C-2.6 10.9 -3.2 10.6 -3.6 10.2Z"/></g>';
    }
    return '<svg class="lily-ngang" viewBox="0 0 96 30" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 20C22 8 50 4 88 9"/><path d="M8 20C20 19 34 15 44 9C32 11 18 15 8 20Z"/>' +
      chuong(40, 6.6, 1) + chuong(54, 5.4, .95) + chuong(67, 5.6, .85) + chuong(78, 7, .72) +
      '<circle cx="88" cy="9" r=".9" fill="currentColor"/></g></svg>';
  }

  /* ---------- các phần của thiệp ---------- */
  function phanBia(cfg, khach) {
    var t = docNgay((suKienChinh(cfg) || {}).thoiGian), m = cfg.mau;
    var trongThe = m === 'do-do' ? '<div class="the-hoa the-hoa-trai">' + cumHoaHong() + '</div><div class="the-hoa the-hoa-phai">' + cumHoaHong(true) + '</div><div class="the-tim">♥</div>'
      : m === 'linh-lan' || m === 'xanh-reu' ? monogram(cfg)
      : m === 'vong-hoa' ? '<div class="vh-goc-the vh-goc-the-tren">' + nhanhHoa() + '</div><div class="vh-goc-the vh-goc-the-duoi">' + nhanhHoa(true) + '</div><div class="vh-mono">' + vongHoa() + '<span>' + esc(chuDau(cfg.chuRe.ten)) + '<i>&amp;</i>' + esc(chuDau(cfg.coDau.ten)) + '</span></div>'
      : m === 'vuon-kinh' ? '<div class="vk-goc vk-goc-tren">' + canhHoaTrang() + '</div><div class="vk-goc vk-goc-duoi">' + canhHoaTrang(true) + '</div><div class="vk-dau">' + canhHoaTrang() + '</div>'
      : m === 'mai-lan' ? '<div class="ml-goc ml-goc-tren">' + canhMai() + '</div><div class="ml-goc ml-goc-duoi">' + hoaLan() + '</div><div class="ml-dau"><span>囍</span></div>'
      : m === 'to-duyen' ? '<svg class="to-vong" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path class="chi" pathLength="1" d="M90 194H22Q6 194 6 178V22Q6 6 22 6H178Q194 6 194 22V178Q194 194 178 194H110"/></svg><div class="to-vong-nut"><svg viewBox="-24 -24 48 70">' + nutDongTam() + '</svg></div>' : '';
    return '<div class="bia" id="bia" role="dialog" aria-label="Thiệp mời">' +
      '<div class="bia-nen">' + trangTriBia(cfg.mau) + '</div>' +
      '<div class="bia-noi-dung' + (trongThe ? ' bia-the' : '') + '">' + trongThe +
        '<p class="bia-nhan">' + esc(cfg.tieuDeBia || 'Thiệp mời cưới') + '</p>' +
        '<h1 class="bia-ten"><span>' + esc(cfg.chuRe.ten) + '</span><em>&amp;</em><span>' + esc(cfg.coDau.ten) + '</span></h1>' +
        (t ? '<p class="bia-ngay">' + hai(t.d) + ' . ' + hai(t.mo) + ' . ' + t.y + '</p>' : '') +
        (khach ? '<div class="bia-khach"><small>Trân trọng kính mời</small><strong>' + esc(khach) + '</strong></div>' : '') +
        '<button class="nut nut-mo" id="nut-mo" type="button">Mở thiệp</button>' +
      '</div>' + (m === 'do-do' ? phongThuBia(cfg, khach, t) : '') + '</div>';
  }

  // Đỏ Đô: thiệp nằm trong phong thư dán sáp. Ngoài phong thư vẫn đủ tên, ngày, tên khách; chạm dấu sáp thì nắp mở, thiệp rút lên.
  function phongThuBia(cfg, khach, t) {
    return '<div class="bt" id="bt">' +
      '<div class="bt-dau"><p class="bia-nhan">' + esc(cfg.tieuDeBia || 'Thiệp mời cưới') + '</p>' +
        '<p class="bt-ten"><span>' + esc(cfg.chuRe.ten) + '</span><em>&amp;</em><span>' + esc(cfg.coDau.ten) + '</span></p>' +
        (t ? '<p class="bt-ngay">' + hai(t.d) + ' . ' + hai(t.mo) + ' . ' + t.y + '</p>' : '') + '</div>' +
      '<div class="bt-bi">' +
        '<div class="bt-sau"></div>' +
        '<svg class="bt-truoc" viewBox="0 0 800 560" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L400 230L800 0V560H0Z" fill="#efe3d1"/><path d="M0 560L400 215L800 560Z" fill="#f8f1e6"/>' +
          '<path d="M0 0L400 230L800 0M0 560L400 215L800 560" fill="none" stroke="#d9c4a2" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>' +
        '<svg class="bt-nap" viewBox="0 0 800 340" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H800L432 322Q400 344 368 322Z" fill="#f4ebdd"/>' +
          '<path d="M0 0L368 322Q400 344 432 322L800 0" fill="none" stroke="#cdb48c" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>' +
        '<p class="bt-kinh-gui">' + (khach ? '<small>Trân trọng kính mời</small><strong>' + esc(khach) + '</strong>' : '<small>Thiệp mời</small>') + '</p>' +
        '<button class="bt-mo" id="bt-mo" type="button" aria-label="Mở phong thư"><span class="bt-sap" aria-hidden="true">♥</span></button>' +
      '</div>' +
      '<p class="bt-goi-y" aria-hidden="true">Chạm dấu sáp để mở thiệp</p></div>';
  }

  function phanDau(cfg) {
    var sk = suKienChinh(cfg), t = sk && docNgay(sk.thoiGian);
    var anh = cfg.anh && cfg.anh.bia;
    var tenDai = Math.max(String(cfg.chuRe.ten || '').length, String(cfg.coDau.ten || '').length);
    var tongTen = String(cfg.chuRe.ten || '').length + String(cfg.coDau.ten || '').length;
    // xếp tên thành cột khi tên dài, hoặc hai tên cộng lại dài (không để "&" treo cuối dòng đầu); tên ngắn như "An & Vy" vẫn một dòng
    var ten = '<h2 class="dau-ten' + (tenDai > 11 || tongTen > 14 ? ' ten-dai' : '') + '"><span>' + esc(cfg.chuRe.ten) + '</span><em>&amp;</em><span>' + esc(cfg.coDau.ten) + '</span></h2>';
    var ngay = t ? '<p class="dau-ngay"><span>' + thuTrongTuan(t) + '</span><b>' + hai(t.d) + '.' + hai(t.mo) + '.' + t.y + '</b><span>' + hai(t.h) + ':' + hai(t.mi) + '</span></p>' : '';
    if (cfg.mau === 'do-do') return '<header class="dau dau-phong-bi"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' +
      '<div class="phong-bi"><div class="pb-sau"></div>' + (anh ? '<div class="pb-anh"><img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high"></div>' : '') +
      '<div class="pb-truoc"></div><div class="pb-hoa">' + cumHoaHong() + '</div><div class="pb-dau"><span>♥</span></div></div>' +
      '<div class="dau-chu">' + ten + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'song-hac') return '<header class="dau dau-hac"><div class="hac-doi"><span class="hac-o">' + hac() + '</span><span class="hac-hy">囍</span><span class="hac-o">' + hac(true) + '</span></div>' +
      (anh ? '<div class="hac-anh"><img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high"></div>' : '') +
      '<div class="dau-chu"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Lễ thành hôn') + '</p>' + ten + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div>' +
      '<div class="hac-may">' + may() + may(true) + '</div></header>';
    if (cfg.mau === 'to-duyen') return '<header class="dau dau-to"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' +
      (anh ? '<div class="to-anh"><img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high"></div>' : '') +
      '<div class="to-ten" style="--k-ten:' + (tenDai > 11 ? Math.max(.62, 11 / tenDai) : tenDai < 5 ? 1.2 : 1).toFixed(2) + '"><span class="to-ten-1">' + esc(cfg.chuRe.ten) + '</span>' + soiChi() + '<span class="to-ten-2">' + esc(cfg.coDau.ten) + '</span></div>' +
      '<div class="dau-chu">' + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'vuon-kinh') return '<header class="dau dau-vk"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' +
      '<div class="vk-khung">' + (anh ? '<img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high">' : '<div class="vk-trong"></div>') + khungVom() +
      '<div class="vk-hoa vk-hoa-trai">' + canhHoaTrang() + '</div><div class="vk-hoa vk-hoa-phai">' + canhHoaTrang(true) + '</div></div>' +
      '<div class="dau-chu">' + ten + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'mai-lan') return '<header class="dau dau-ml">' +
      (anh ? '<div class="ml-khung"><img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high">' +
        '<div class="ml-khung-mai">' + canhMai() + '</div><div class="ml-khung-lan">' + hoaLan() + '</div></div>'
        : '<div class="ml-khong-anh" aria-hidden="true">' + canhMai() + '</div>') + // không ảnh bìa: chỉ cành mai, không để khung trống
      '<div class="dau-chu"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Lễ thành hôn') + '</p>' + ten + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'vong-hoa') return '<header class="dau dau-vh"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' +
      '<div class="vh-khung"><div class="vh-anh">' + (anh ? '<img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high">' : '<div class="vh-trong"></div>') + '</div>' + vongHoa() + '</div>' +
      (t ? '<p class="vh-so">' + hai(t.d) + '.' + hai(t.mo) + '</p>' : '') +
      '<div class="dau-chu">' + ten + '<p class="vh-cuoi">We are getting married</p>' + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'thu-moi') { // hai ảnh in nghiêng chồng lên nhau, cành lily nét mảnh
      var album = (cfg.anh && cfg.anh.album) || [];
      var a1 = anh || album[0] || '';                         // không có ảnh bìa: lấy ảnh album làm ảnh chính, không để khung trống
      var a2 = (anh ? album[1] || album[0] : album[1]) || ''; // ảnh thứ hai ưu tiên ảnh album thứ 2 cho đỡ lặp ảnh đầu album
      if (a2 === a1) a2 = '';
      return '<header class="dau dau-tm"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'We are getting married') + '</p>' + ten +
        (a1 ? '<div class="tm-anh' + (a2 ? ' tm-hai' : '') + '">' +
          '<figure class="tm-in tm-in-1"><img src="' + esc(a1) + '" alt="Ảnh cưới" fetchpriority="high"></figure>' +
          (a2 ? '<figure class="tm-in tm-in-2"><img src="' + esc(a2) + '" alt="Ảnh cưới" loading="lazy"></figure>' : '') +
          '<span class="tm-hoa tm-hoa-trai">' + canhLily() + '</span><span class="tm-hoa tm-hoa-phai">' + canhLily(true) + '</span></div>'
        : '<div class="ngan ngan-tm ngan-tm-dau"><span></span>' + lilyNgang() + '<span></span></div>') +
        '<div class="dau-chu">' + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    }
    if (cfg.mau === 'anh-lon') return '<header class="dau dau-al">' + // ảnh tràn màn hình, tên và ngày đặt trên ảnh
      '<div class="al-khung' + (anh ? '' : ' al-trong') + '">' + (anh ? '<img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high">'
        : '<span class="al-mono" aria-hidden="true">' + esc(chuDau(cfg.chuRe.ten)) + '<i>&amp;</i>' + esc(chuDau(cfg.coDau.ten)) + '</span>') + // không ảnh bìa: nền tối có chữ lồng

      '<div class="al-phu"><p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' + ten +
      (t ? '<p class="al-ngay"><span>' + hai(t.d) + '</span><i></i><span>' + hai(t.mo) + '</span><i></i><span>' + t.y + '</span></p>' : '') + '</div></div>' +
      '<div class="dau-chu">' + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    if (cfg.mau === 'linh-lan') return '<header class="dau dau-in"><div class="in-vom"><div class="in-hoa">' + canhLinhLan() + '</div>' +
      (t ? '<div class="in-ngay-doc"><span>' + hai(t.d) + '</span><span>' + hai(t.mo) + '</span><span>' + String(t.y).slice(2) + '</span></div>' : '') +
      '<p class="in-ten"><span>' + esc(cfg.chuRe.ten) + ' &amp;</span><span>' + esc(cfg.coDau.ten) + '</span></p></div>' +
      (anh ? '<div class="dau-anh"><img src="' + esc(anh) + '" alt="Ảnh cưới" fetchpriority="high"></div>' : '') +
      '<div class="dau-chu">' + monogram(cfg) + ngay + (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') + '</div></header>';
    return '<header class="dau">' +
      (anh ? '<div class="dau-anh"><img src="' + esc(anh) + '" alt="Ảnh cưới của ' + esc(cfg.chuRe.ten) + ' và ' + esc(cfg.coDau.ten) + '" fetchpriority="high"></div>'
        : cfg.mau === 'hoa-pastel' ? '<div class="dau-hoa-trong" aria-hidden="true">' + HOA + '</div>' // hoa-pastel không ảnh bìa: cụm hoa thay ảnh
        : '<div class="dau-trong" aria-hidden="true"><span>' + esc(chuDau(cfg.chuRe.ten)) + '<i>&amp;</i>' + esc(chuDau(cfg.coDau.ten)) + '</span></div>') + // mẫu khác: khối chữ lồng thay ảnh
      '<div class="dau-chu">' +
        '<p class="dau-nhan">' + esc(cfg.tieuDeDau || 'Save the date') + '</p>' + ten + ngay +
        (cfg.cauNoi ? '<p class="dau-cau">' + nl2br(cfg.cauNoi) + '</p>' : '') +
      '</div></header>';
  }

  function phanLoiMoi(cfg, khach) {
    function ho(nha, tieuDe) {
      if (!nha) return '';
      return '<div class="ho"><h4>' + tieuDe + '</h4>' +
        (nha.cha ? '<p>' + esc(nha.cha) + '</p>' : '') + (nha.me ? '<p>' + esc(nha.me) + '</p>' : '') +
        (nha.diaChi ? '<p class="ho-dc">' + esc(nha.diaChi) + '</p>' : '') + '</div>';
    }
    function nguoi(p, vai) {
      return '<div class="nguoi"><small>' + esc(p.thuTu || vai) + '</small><strong>' + esc(p.hoTen || p.ten) + '</strong></div>';
    }
    return '<section class="phan loi-moi hien-dan">' +
      '<div class="hai-ho">' + ho(cfg.nhaTrai, 'Nhà trai') + ho(cfg.nhaGai, 'Nhà gái') + '</div>' +
      '<p class="bao-tin">' + esc(cfg.cauBaoTin || 'Trân trọng báo tin lễ thành hôn của con chúng tôi') + '</p>' +
      '<div class="doi">' + nguoi(cfg.chuRe, 'Chú rể') + '<span class="va">&amp;</span>' + nguoi(cfg.coDau, 'Cô dâu') + '</div>' +
      '<div class="kinh-moi"><p>Trân trọng kính mời</p>' +
        '<p class="kinh-moi-ten">' + (khach ? esc(khach) : '<span class="cho-trong">Quý khách</span>') + '</p>' +
        '<p>' + nl2br(cfg.loiMoi || 'Tới dự buổi tiệc chung vui cùng gia đình chúng tôi.') + '</p></div>' +
      '</section>';
  }

  function phanLich(t) { // lịch tháng có đánh dấu ngày cưới
    var dau = new Date(Date.UTC(t.y, t.mo - 1, 1)).getUTCDay(); // 0 = CN
    var soNgay = new Date(Date.UTC(t.y, t.mo, 0)).getUTCDate();
    var lech = (dau + 6) % 7, o = '';
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (x) { o += '<b>' + x + '</b>'; });
    for (var i = 0; i < lech; i++) o += '<span></span>';
    for (var d = 1; d <= soNgay; d++) o += '<span' + (d === t.d ? ' class="ngay-cuoi" aria-label="Ngày cưới"' : '') + '>' + d + '</span>';
    return '<div class="lich"><p class="lich-thang">Tháng ' + hai(t.mo) + ' / ' + t.y + '</p><div class="lich-luoi">' + o + '</div></div>';
  }

  function phanSuKien(cfg) {
    var ds = cfg.suKien || []; if (!ds.length) return '';
    var chinh = docNgay((suKienChinh(cfg) || {}).thoiGian);
    return '<section class="phan su-kien hien-dan"><h3 class="tieu-de">' + esc(cfg.tieuDeSuKien || 'Sự kiện cưới') + '</h3>' +
      (chinh && (cfg.hienThi || {}).lich !== false ? phanLich(chinh) : '') +
      ds.map(function (sk) {
        var t = docNgay(sk.thoiGian);
        return '<article class="the-sk">' +
          '<h4>' + esc(sk.ten) + '</h4>' +
          (t ? '<p class="sk-gio">Vào lúc ' + hai(t.h) + ' giờ ' + hai(t.mi) + ', ' + thuTrongTuan(t) + '</p>' +
               '<p class="sk-ngay"><span>' + hai(t.d) + '</span><span>' + hai(t.mo) + '</span><span>' + t.y + '</span></p>' +
               '<div class="sk-hang"><span class="sk-thu">' + thuTrongTuan(t) + '</span><b>' + hai(t.d) + '<i class="sk-m">.' + hai(t.mo) + '</i></b>' +
               '<span class="sk-thang">Tháng ' + hai(t.mo) + '</span><span class="sk-nam-b">Năm ' + t.y + '</span></div><p class="sk-nam">' + t.y + '</p>' +
               '<p class="sk-am">(' + esc(amLich(t, sk.amLich)) + ')</p>' : '') +
          (sk.gioDonKhach || sk.gioKhaiTiec ? '<div class="sk-gio2">' +
            (sk.gioDonKhach ? '<div><small>Đón khách</small><b>' + esc(sk.gioDonKhach) + '</b></div>' : '') +
            (sk.gioKhaiTiec ? '<div><small>Khai tiệc</small><b>' + esc(sk.gioKhaiTiec) + '</b></div>' : '') + '</div>' : '') +
          (sk.diaDiem ? '<p class="sk-noi">' + esc(sk.diaDiem) + '</p>' : '') +
          (sk.diaChi ? '<p class="sk-dc">' + esc(sk.diaChi) + '</p>' : '') +
          '<div class="sk-nut">' +
            '<a class="nut" href="' + esc(linkBanDo(sk)) + '" target="_blank" rel="noopener">Chỉ đường</a>' +
            (t ? '<a class="nut nut-vien" href="' + esc(linkLich(sk, cfg)) + '" target="_blank" rel="noopener">Lưu vào lịch</a>' : '') +
          '</div></article>';
      }).join('') + '</section>';
  }

  function phanDemNguoc(cfg) {
    var sk = suKienChinh(cfg); if (!sk || !docNgay(sk.thoiGian) || (cfg.hienThi || {}).demNguoc === false) return '';
    return '<section class="phan dem-nguoc hien-dan"><h3 class="tieu-de">Đếm ngược</h3>' +
      '<div class="dn-o" id="dem-nguoc" data-ms="' + docNgay(sk.thoiGian).ms + '">' +
      ['Ngày', 'Giờ', 'Phút', 'Giây'].map(function (x) { return '<div><b>--</b><span>' + x + '</span></div>'; }).join('') +
      '</div><p class="dn-xong" hidden>Cảm ơn quý khách đã đến chung vui cùng gia đình chúng tôi.</p></section>';
  }

  /* điểm giữ khi ảnh bị cắt (khách chọn ở trang soạn), dạng "x% y%" */
  function viTriHopLe(v) { return /^(100|\d{1,2}(\.\d)?)% (100|\d{1,2}(\.\d)?)%$/.test(String(v || '')) ? String(v) : ''; }
  function kieuViTri(v) { v = viTriHopLe(v); return v ? ' style="object-position:' + v + '"' : ''; }
  function phanChuyenTinh(cfg) {
    var ds = cfg.chuyenTinhYeu || []; if (!ds.length) return '';
    var tim = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
    return '<section class="phan chuyen-tinh hien-dan"><h3 class="tieu-de">Chuyện tình yêu</h3><ol class="dong-tg tg-' + caiDat(cfg).chuyenTinh + '">' +
      ds.map(function (c, i) {
        return (i ? '<li class="tg-noi' + (i % 2 ? '' : ' tg-noi-nguoc') + '" aria-hidden="true"></li>' : '') + '<li class="tg-muc' + (c.anh ? ' co-anh' : '') + (i % 2 ? ' tg-phai' : '') + '"><span class="tg-nut">' + tim + '</span>' +
          (c.anh ? '<figure class="tg-anh"><span class="tg-khung"><img src="' + esc(c.anh) + '" alt="" loading="lazy"' + kieuViTri(c.viTri) + '></span></figure>' : '') +
          '<div class="tg-chu">' + (c.moc ? '<span class="moc">' + esc(c.moc) + '</span>' : '') + '<h4>' + esc(c.tieuDe) + '</h4>' + (c.noiDung ? '<p>' + nl2br(c.noiDung) + '</p>' : '') + '</div></li>';
      }).join('') + '<li class="tg-ket" aria-hidden="true"><span class="tg-nut">' + tim + '</span></li></ol></section>';
  }

  function phanAlbum(cfg) {
    var ds = (cfg.anh && cfg.anh.album) || []; if (!ds.length) return '';
    var kieu = caiDat(cfg).album, o = function (a, i, them) {
      return '<button type="button" class="album-o' + (them || '') + '" data-i="' + i + '" aria-label="Xem ảnh ' + (i + 1) + '"><img src="' + esc(a) + '" alt="Ảnh cưới ' + (i + 1) + '" loading="lazy"></button>';
    };
    var cham = '<div class="al-cham">' + ds.map(function (_, i) { return '<button type="button" data-den="' + i + '" aria-label="Ảnh ' + (i + 1) + '"></button>'; }).join('') + '</div>';
    var nut = '<button type="button" class="al-nut al-truoc" aria-label="Ảnh trước">‹</button><button type="button" class="al-nut al-sau" aria-label="Ảnh sau">›</button>';
    var than;
    if (kieu === 'xoay-3d') than = '<div class="al-3d" data-album="xoay-3d"><div class="al-san">' + ds.map(function (a, i) { return o(a, i, ' cf-o'); }).join('') + '</div>' + nut + cham + '</div>';
    else if (kieu === 'truot') than = '<div class="al-truot" data-album="truot"><div class="al-ray">' + ds.map(function (a, i) { return o(a, i, ' tr-o'); }).join('') + '</div>' + nut + cham + '</div>';
    else if (kieu === 'lech') { // số ảnh lẻ: ảnh cuối trải ngang dưới hai cột, không để hở một cột
      var chan = ds.length - ds.length % 2, dsChan = ds.slice(0, chan);
      than = '<div class="album-luoi al-lech">' + (chan ? '<div class="al-cot">' + dsChan.map(function (a, i) { return i % 2 ? '' : o(a, i); }).join('') +
        '</div><div class="al-cot al-cot-2">' + dsChan.map(function (a, i) { return i % 2 ? o(a, i) : ''; }).join('') + '</div>' : '') +
        (chan < ds.length ? o(ds[chan], chan, ' al-cuoi') : '') + '</div>';
    }
    else if (kieu === 'phim') than = '<div class="al-phim"><div class="al-cuon">' + ds.map(function (a, i) { return o(a, i, ' phim-o'); }).join('') + '</div></div><p class="al-goi-y">Vuốt ngang để xem thêm</p>';
    else than = '<div class="album-luoi al-' + kieu + '">' + ds.map(function (a, i) { return o(a, i); }).join('') + '</div>';
    return '<section class="phan album hien-dan"><h3 class="tieu-de">Album ảnh cưới</h3>' + than + '</section>';
  }

  /* slide album: xoay 3D (vẽ từng khung hình, kéo theo ngón tay), trượt từng ảnh */
  var henAlbum = null, rafAlbum = 0;
  function chayAlbum(moAnh) {
    clearInterval(henAlbum); cancelAnimationFrame(rafAlbum);
    var khung = document.querySelector('[data-album]'); if (!khung) return;
    if (khung.getAttribute('data-album') === 'xoay-3d') return chay3D(khung, moAnh);
    var oS = [].slice.call(khung.querySelectorAll('.album-o')), n = oS.length, i = 0, chamS = khung.querySelectorAll('.al-cham button'), ray = khung.querySelector('.al-ray');
    function danhDau() { chamS.forEach(function (c, j) { c.classList.toggle('dang', j === i); }); }
    function den(j) { i = (j + n) % n; danhDau(); ray.scrollTo({ left: i * ray.clientWidth, behavior: 'smooth' }); }
    function tuChay() { clearInterval(henAlbum); if (GIAM_CHUYEN_DONG || n < 2) return; henAlbum = setInterval(function () { var r = khung.getBoundingClientRect(); if (!document.hidden && r.top < innerHeight && r.bottom > 0) den(i + 1); }, 4500); }
    khung.querySelector('.al-truoc').onclick = function () { den(i - 1); tuChay(); };
    khung.querySelector('.al-sau').onclick = function () { den(i + 1); tuChay(); };
    chamS.forEach(function (c) { c.onclick = function () { den(+c.dataset.den); tuChay(); }; });
    oS.forEach(function (e, j) { e.onclick = function () { moAnh(j); }; });
    ray.addEventListener('scroll', function () { var j = Math.round(ray.scrollLeft / ray.clientWidth); if (j !== i) { i = j; danhDau(); } }, { passive: true });
    khung.addEventListener('pointerenter', function () { clearInterval(henAlbum); });
    khung.addEventListener('pointerleave', tuChay);
    danhDau(); tuChay();
  }

  function chay3D(khung, moAnh) {
    var san = khung.querySelector('.al-san'), oS = [].slice.call(san.querySelectorAll('.cf-o')), n = oS.length;
    var chamS = khung.querySelectorAll('.al-cham button'), pos = 0, keo = null;
    var maxA = n < 2 ? 1 : Math.min(3.3, n / 2 - 0.12); // 1 ảnh: hiện rõ, không mờ
    if (n < 2) khung.classList.add('mot-anh');
    oS.forEach(function (e) { var im = e.querySelector('img'); if (im) { im.draggable = false; im.loading = 'eager'; } });
    function chiSo() { return ((Math.round(pos) % n) + n) % n; }
    function ve() {
      var gan = chiSo();
      oS.forEach(function (e, j) {
        var d = ((j - pos) % n + n) % n; if (d > n / 2) d -= n;
        var a = Math.abs(d), s = d < 0 ? -1 : 1, m = Math.min(a, 1);
        var x = s * (a <= 1 ? a * 40 : 40 + (a - 1) * 17);                 // vị trí ngang, % bề rộng ảnh
        var z = -(m * 140 + Math.max(a - 1, 0) * 80);                       // lùi ra sau
        var op = a <= 1 ? 1 : 1 - (a - 1) * 0.3;
        if (a > maxA - 0.6) op *= Math.max(0, (maxA - a) / 0.6);           // mờ dần trước chỗ nối vòng
        e.style.transform = 'translateX(calc(-50% + ' + x.toFixed(2) + '%)) perspective(1100px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + (-s * m * 46).toFixed(2) + 'deg)';
        e.style.opacity = op.toFixed(3);
        e.style.zIndex = 100 - Math.round(a * 10);
        e.style.visibility = op < 0.02 ? 'hidden' : '';
        e.style.setProperty('--toi', (m * 0.16 + Math.max(a - 1, 0) * 0.06).toFixed(3));
        e.classList.toggle('dang', j === gan);
        e.tabIndex = j === gan ? 0 : -1;
      });
      chamS.forEach(function (c, j) { c.classList.toggle('dang', j === gan); });
    }
    function chay(dich, tg, kieuEase) {
      cancelAnimationFrame(rafAlbum);
      var bd = pos, t0 = performance.now();
      if (Math.abs(dich - bd) < 0.001) { pos = dich; ve(); return; }
      function buoc(now) {
        var k = Math.min(1, (now - t0) / tg);
        var e = kieuEase === 'ra' ? 1 - Math.pow(1 - k, 4) : (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        pos = bd + (dich - bd) * e; ve();
        if (k < 1) rafAlbum = requestAnimationFrame(buoc); else { pos = dich; ve(); }
      }
      rafAlbum = requestAnimationFrame(buoc);
    }
    function den(j, tg) { // đi đường ngắn nhất tới ảnh j
      var hien = Math.round(pos), lech = ((j - hien) % n + n) % n; if (lech > n / 2) lech -= n;
      chay(hien + lech, tg || 750);
    }
    function tuChay() {
      clearInterval(henAlbum); if (GIAM_CHUYEN_DONG || n < 2) return;
      henAlbum = setInterval(function () { var r = san.getBoundingClientRect(); if (!keo && !document.hidden && r.top < innerHeight && r.bottom > 0) den(chiSo() + 1, 900); }, 4200);
    }
    khung.querySelector('.al-truoc').onclick = function () { den(chiSo() - 1); tuChay(); };
    khung.querySelector('.al-sau').onclick = function () { den(chiSo() + 1); tuChay(); };
    chamS.forEach(function (c) { c.onclick = function () { den(+c.dataset.den); tuChay(); }; });
    oS.forEach(function (e, j) { e.onclick = function () { if (keo && keo.daKeo) return; if (j === chiSo()) moAnh(j); else den(j); tuChay(); }; });
    khung.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { den(chiSo() - 1); tuChay(); } if (e.key === 'ArrowRight') { den(chiSo() + 1); tuChay(); } });
    // kéo / vuốt: ảnh đi theo ngón tay, thả ra thì trôi tiếp theo đà
    san.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      cancelAnimationFrame(rafAlbum); clearInterval(henAlbum);
      keo = { x: e.clientX, y: e.clientY, p: pos, lx: e.clientX, lt: performance.now(), v: 0, daKeo: false, id: e.pointerId };
    });
    san.addEventListener('pointermove', function (e) {
      if (!keo || e.pointerId !== keo.id) return;
      var dx = e.clientX - keo.x;
      if (!keo.daKeo) {
        if (Math.abs(e.clientY - keo.y) > Math.abs(dx) && Math.abs(e.clientY - keo.y) > 8) { keo = null; tuChay(); return; } // đang cuộn dọc
        if (Math.abs(dx) < 6) return;
        keo.daKeo = true; try { san.setPointerCapture(e.pointerId); } catch (er) {}
        san.classList.add('dang-keo');
      }
      var now = performance.now(), w = san.clientWidth * 0.42;
      keo.v = 0.8 * keo.v + 0.2 * ((e.clientX - keo.lx) / Math.max(1, now - keo.lt));
      keo.lx = e.clientX; keo.lt = now;
      pos = keo.p - dx / w; ve();
    });
    function tha(e) {
      if (!keo || e.pointerId !== keo.id) return;
      var k = keo;
      if (k.daKeo) {
        san.classList.remove('dang-keo');
        var w = san.clientWidth * 0.42, dich = Math.round(pos - k.v * 220 / w);
        dich = Math.max(Math.round(k.p) - 3, Math.min(Math.round(k.p) + 3, dich));
        chay(dich, 620, 'ra');
        setTimeout(function () { keo = null; }, 0);
      } else keo = null;
      tuChay();
    }
    san.addEventListener('pointerup', tha); san.addEventListener('pointercancel', tha);
    khung.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') clearInterval(henAlbum); });
    khung.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') tuChay(); });
    ve(); tuChay();
  }

  function phanXacNhan(cfg, khach) {
    if (cfg.rsvp && cfg.rsvp.bat === false) return '';
    var han = cfg.rsvp && docNgay(cfg.rsvp.hanChot);
    return '<section class="phan xac-nhan hien-dan" id="xac-nhan"><h3 class="tieu-de">Xác nhận tham dự</h3>' +
      '<p class="mo-ta">Để chuẩn bị chu đáo, gia đình mong nhận được phản hồi của quý khách' +
      (han ? ' trước ngày ' + hai(han.d) + '/' + hai(han.mo) + '/' + han.y : '') + '.</p>' +
      '<form class="bieu-mau" id="form-xn" novalidate>' +
        '<label><span>Họ và tên <span class="sao" aria-hidden="true">*</span></span><input name="ten" required maxlength="80" autocomplete="name" value="' + esc(khach) + '"></label>' +
        '<label>Số điện thoại (không bắt buộc)<input name="sdt" maxlength="15" inputmode="tel" autocomplete="tel"></label>' +
        '<fieldset class="chon-the"><legend>Quý khách sẽ</legend><div class="cac-the">' +
          '<label><input type="radio" name="thamDu" value="co" checked><span>Tham dự</span></label>' +
          '<label><input type="radio" name="thamDu" value="khong"><span>Không thể tham dự</span></label></div></fieldset>' +
        '<div class="o-so-nguoi"><span class="nhan-o">Số người tham dự</span><div class="buoc-so">' +
          '<button type="button" data-buoc="-1" aria-label="Bớt một người">−</button>' +
          '<input name="soNguoi" type="number" min="1" max="20" value="1" inputmode="numeric" aria-label="Số người tham dự">' +
          '<button type="button" data-buoc="1" aria-label="Thêm một người">+</button></div></div>' +
        '<fieldset class="chon-the"><legend>Khách của</legend><div class="cac-the">' +
          ['Nhà trai', 'Nhà gái', 'Cả hai'].map(function (b, i) { return '<label><input type="radio" name="ben" value="' + b + '"' + (i ? '' : ' checked') + '><span>' + b + '</span></label>'; }).join('') +
          '</div></fieldset>' +
        '<label>Lời nhắn (không bắt buộc)<textarea name="loiNhan" rows="2" maxlength="300"></textarea></label>' +
        '<input class="bay" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="nut" type="submit">Gửi xác nhận</button><p class="tb" role="status"></p>' +
      '</form></section>';
  }

  function phanLuuBut(cfg) {
    if (cfg.luuBut && cfg.luuBut.bat === false) return '';
    return '<section class="phan luu-but hien-dan"><h3 class="tieu-de">Sổ lưu bút</h3>' +
      '<p class="mo-ta">Gửi lời chúc tới cô dâu và chú rể.</p>' +
      '<form class="bieu-mau" id="form-lb" novalidate>' +
        '<label><span>Họ và tên <span class="sao" aria-hidden="true">*</span></span><input name="ten" required maxlength="80" value="' + esc(tenKhach()) + '"></label>' +
        '<label><span>Lời chúc <span class="sao" aria-hidden="true">*</span></span><textarea name="loiChuc" rows="3" required maxlength="500"></textarea></label>' +
        '<input class="bay" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="nut" type="submit">Gửi lời chúc</button><p class="tb" role="status"></p>' +
      '</form><a class="xem-lc" href="#loi-chuc-khach">Xem lời chúc của khách mời</a></section>';
  }
  /* danh sách lời chúc ở cuối thiệp, lấy từ Google Sheet riêng của thiệp */
  function phanDsLoiChuc(cfg) {
    if (cfg.luuBut && cfg.luuBut.bat === false) return '';
    return '<section class="phan ds-lc-cuoi hien-dan" id="loi-chuc-khach"><h3 class="tieu-de">Lời chúc từ khách mời</h3>' +
      '<p class="mo-ta dang-tai" id="lb-dem">Đang tải lời chúc…</p>' +
      '<div class="ds-loi-chuc" id="ds-lb" aria-live="polite"></div>' +
      '<button class="nut nut-vien" type="button" id="lb-them" hidden>Xem thêm lời chúc</button></section>';
  }

  function phanMungCuoi(cfg) {
    var ds = cfg.mungCuoi || []; if (!ds.length) return '';
    return '<section class="phan mung-cuoi hien-dan"><h3 class="tieu-de">Hộp mừng cưới</h3>' +
      '<p class="mo-ta">' + esc(cfg.loiMungCuoi || 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi. Quý khách ở xa có thể gửi quà mừng qua tài khoản dưới đây.') + '</p>' +
      '<button class="nut nut-vien" type="button" id="nut-mung" aria-expanded="false">Xem thông tin mừng cưới</button>' +
      '<div class="ds-qr" id="ds-qr" hidden>' + ds.map(function (m) {
        return '<div class="the-qr"><h4>' + esc(m.ben) + '</h4>' +
          (m.anhQR ? '<img src="' + esc(m.anhQR) + '" alt="Mã QR chuyển khoản ' + esc(m.ben) + '" loading="lazy">' : '') +
          '<p>' + esc(m.nganHang) + '</p>' +
          (m.soTaiKhoan ? '<p class="stk"><b>' + esc(m.soTaiKhoan) + '</b> <button type="button" class="nut-chep" data-chep="' + esc(m.soTaiKhoan) + '">Sao chép</button></p>' : '') +
          (m.chuTaiKhoan ? '<p>' + esc(m.chuTaiKhoan) + '</p>' : '') + '</div>';
      }).join('') + '</div></section>';
  }

  function phanCuoi(cfg) {
    var ch = window.CAU_HINH || {};
    return '<footer class="cuoi"><p class="cam-on">' + esc(cfg.loiCamOn || 'Rất hân hạnh được đón tiếp') + '</p>' +
      '<p class="cuoi-ten">' + esc(cfg.chuRe.ten) + ' &amp; ' + esc(cfg.coDau.ten) + '</p>' +
      (cfg.anThuongHieu || !ch.tenCuaHang ? '' :
        '<p class="thuong-hieu"><a href="' + esc(ch.duongDanCuaHang || '/') + '" target="_blank" rel="noopener">Thiệp cưới online — ' + esc(ch.tenCuaHang) + '</a></p>') +
      '</footer>';
  }

  /* ---------- cài đặt hiệu ứng, giao diện ---------- */
  var BAY_THEO_MAU = { 'song-hy': 'hoa', 'toi-gian': 'tim', 'hoa-pastel': 'hoa-tim', 'co-dien': 'hoa', 'hien-dai': 'tim', 'han-quoc': 'hoa', 'vuon-xanh': 'la', 'dem-sao': 'sao', 'linh-lan': 'hoa', 'do-do': 'tim', 'xanh-reu': 'la', 'song-hac': 'hoa', 'to-duyen': 'tim', 'vuon-kinh': 'hoa', 'mai-lan': 'hoa', 'vong-hoa': 'hoa', 'thu-moi': 'hoa', 'anh-lon': 'tim' };
  /* kiểu trình bày chuyện tình yêu */
  var KIEU_CT = { 'truc-giua': 1, 'uon-luon': 1, 'le-trai': 1, 'the-anh': 1, 'nhat-ky': 1 };
  var CT_THEO_MAU = { 'vong-hoa': 'uon-luon', 'thu-moi': 'the-anh' };
  /* cách ảnh album (dạng lưới) xuất hiện khi cuộn tới */
  var KIEU_AA = { 'hai-ben': 1, 'noi-len': 1, 'phong-to': 1, 'xoay': 1, 'man-che': 1, 'lat': 1, 'khong': 1 };
  var AA_THEO_MAU = { 'anh-lon': 'xoay', 'to-duyen': 'xoay', 'han-quoc': 'man-che' };
  var KIEU_TC = { 'mot': 1, 'mo-dan': 1, 'ken-burns': 1, 'truot': 1, 'mo-rem': 1, 'phong-to': 1, 'tron': 1 };
  var henTC = 0, roTC = null;
  /* Trình chiếu ảnh đầu thiệp: phủ các lớp ảnh đúng khung ảnh của từng mẫu, ảnh gốc giữ chỗ bên dưới */
  function trinhChieu(cfg, hu) {
    clearInterval(henTC); if (roTC) { roTC.disconnect(); roTC = null; }
    if (hu.anhDau === 'mot') return;
    var goc = document.querySelector('header.dau img[fetchpriority]'); if (!goc) return;
    var ds = [], them = function (u) { if (u && ds.indexOf(u) < 0 && ds.length < 8) ds.push(u); };
    them(cfg.anh && cfg.anh.bia); ((cfg.anh && cfg.anh.album) || []).forEach(them);
    if (ds.length < 2) return;
    var cha = goc.parentNode;
    if (getComputedStyle(cha).position === 'static') cha.style.position = 'relative';
    var bo = document.createElement('div'); bo.className = 'tc tc-' + hu.anhDau; bo.setAttribute('aria-hidden', 'true');
    bo.style.setProperty('--tc-ms', hu.tocDoAnhDau + 'ms');
    bo.innerHTML = ds.map(function (u, i) { return '<div class="tc-o' + (i ? '' : ' hien') + '"><img src="' + esc(u) + '" alt="" ' + (i ? 'loading="lazy"' : '') + '></div>'; }).join('') +
      '<div class="tc-cham">' + ds.map(function (u, i) { return '<i' + (i ? '' : ' class="hien"') + '></i>'; }).join('') + '</div>';
    goc.insertAdjacentElement('afterend', bo);
    function dat() {
      var cs = getComputedStyle(goc), px = function (k) { return parseFloat(cs[k]) || 0; };
      var l = px('borderLeftWidth') + px('paddingLeft'), t = px('borderTopWidth') + px('paddingTop');
      bo.style.left = goc.offsetLeft + l + 'px'; bo.style.top = goc.offsetTop + t + 'px';
      bo.style.width = goc.offsetWidth - l - px('borderRightWidth') - px('paddingRight') + 'px';
      bo.style.height = goc.offsetHeight - t - px('borderBottomWidth') - px('paddingBottom') + 'px';
      bo.style.borderRadius = cs.borderRadius; bo.style.filter = cs.filter === 'none' ? '' : cs.filter;
      bo.style.setProperty('--tc-op', cs.objectPosition);
    }
    dat();
    if (window.ResizeObserver) { roTC = new ResizeObserver(dat); roTC.observe(goc); roTC.observe(cha); }
    goc.addEventListener('load', dat);
    if (GIAM_CHUYEN_DONG) return;
    var o = bo.querySelectorAll('.tc-o'), ch = bo.querySelectorAll('.tc-cham i'), i = 0;
    henTC = setInterval(function () {
      if (document.hidden || !bo.isConnected) return;
      var r = bo.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var truoc = i; i = (i + 1) % o.length;
      o.forEach(function (x) { x.classList.remove('vua'); });
      o[truoc].classList.add('vua'); o[truoc].classList.remove('hien');
      void o[i].offsetWidth; o[i].classList.add('hien');
      ch[truoc].classList.remove('hien'); ch[i].classList.add('hien');
    }, hu.tocDoAnhDau);
  }

  function caiDat(cfg) {
    var h = cfg.hieuUng || {}, g = cfg.giaoDien || {};
    return {
      bay: !h.bay || h.bay === 'theo-mau' ? BAY_THEO_MAU[cfg.mau] : h.bay,
      matDo: h.matDo || 'vua', cuon: h.cuon || 'mo-dan', lapLai: h.lapLai !== false, moBia: h.moBia || 'mo-dan', banTim: h.banTim !== false,
      mauNhan: /^#[0-9a-f]{6}$/i.test(g.mauNhan || '') ? g.mauNhan : '', coChu: g.coChu || 'vua',
      album: !g.album || g.album === 'theo-mau' ? (ALBUM_THEO_MAU[cfg.mau] || 'luoi') : g.album,
      anhAlbum: KIEU_AA[h.anhAlbum] ? h.anhAlbum : (AA_THEO_MAU[cfg.mau] || 'hai-ben'),
      chuyenTinh: KIEU_CT[g.chuyenTinh] ? g.chuyenTinh : (CT_THEO_MAU[cfg.mau] || 'truc-giua'),
      fontTen: FONT_TEN[g.fontTen] ? g.fontTen : '', fontChu: FONT_CHU[g.fontChu] ? g.fontChu : '',
      anhDau: KIEU_TC[g.anhDau] ? g.anhDau : 'mot', tocDoAnhDau: { nhanh: 3200, cham: 6500 }[g.tocDoAnhDau] || 4800
    };
  }
  var GIAM_CHUYEN_DONG = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nhạc nền từ YouTube: phát bằng trình phát chính thức của YouTube (không tải file) */
  function ytId(u) {
    var m = String(u || '').match(/^https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  var ytApi = null;
  function napYT() {
    if (ytApi) return ytApi;
    ytApi = new Promise(function (ok) {
      if (window.YT && YT.Player) return ok();
      var cu = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (cu) cu(); ok(); };
      var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
    });
    return ytApi;
  }
  function taoNhacYT(id) { // cùng cách dùng với Audio: play(), pause(), paused
    var o = { paused: true, muonPhat: false, player: null, khoa: 'yt:' + id,
      getAttribute: function () { return o.khoa; },
      play: function () { o.muonPhat = true; if (o.player && o.player.playVideo) o.player.playVideo(); return Promise.resolve(); },
      pause: function () { o.muonPhat = false; if (o.player && o.player.pauseVideo) o.player.pauseVideo(); }
    };
    o.gan = function (el) {
      napYT().then(function () {
        if (o.player) { try { o.player.destroy(); } catch (e) {} }
        o.paused = true;
        o.player = new YT.Player(el, { videoId: id, width: '100%', height: '100%',
          playerVars: { rel: 0, playsinline: 1, loop: 1, playlist: id, modestbranding: 1 },
          events: {
            onReady: function () { if (o.muonPhat) o.player.playVideo(); },
            onStateChange: function (e) { o.paused = e.data !== 1; if (e.data === 1) o.muonPhat = true; if (o.onplay) o.onplay(); }
          } });
      });
    };
    return o;
  }
  function phanNhacYT(cfg) {
    if (!cfg.nhac || !ytId(cfg.nhac.src)) return '';
    // trình phát chỉ để phát tiếng, không hiện video trong thiệp; bật/tắt bằng nút nhạc
    return '<div class="yt-an" aria-hidden="true"><div id="yt-nhac"></div></div>';
  }

  /* chỉ nhận link http(s) hoặc đường dẫn trong trang — chặn javascript:, data: … do khách nhập */
  function urlAn(u) {
    u = String(u == null ? '' : u).trim();
    return /^https?:\/\//i.test(u) || /^\/(?!\/)/.test(u) ? u : '';
  }
  function lamSach(cfg) {
    if (cfg.anh) { cfg.anh.bia = urlAn(cfg.anh.bia); cfg.anh.album = (cfg.anh.album || []).map(urlAn).filter(Boolean); }
    (cfg.chuyenTinhYeu || []).forEach(function (c) { c.anh = urlAn(c.anh); });
    (cfg.mungCuoi || []).forEach(function (m) { m.anhQR = urlAn(m.anhQR); });
    (cfg.suKien || []).forEach(function (k) { k.banDo = urlAn(k.banDo); });
    var ch = window.CAU_HINH || {};
    if (!cfg.nhac && ch.nhacMacDinh) cfg.nhac = { src: ch.nhacMacDinh.url, tenBai: ch.nhacMacDinh.ten, tuPhat: true };
    if (cfg.nhac) cfg.nhac.src = urlAn(cfg.nhac.src);
    if (cfg.apiUrl) cfg.apiUrl = /^https:\/\/script\.google(usercontent)?\.com\//.test(cfg.apiUrl) ? cfg.apiUrl : '';
    return cfg;
  }

  /* ---------- dựng trang ---------- */
  function dung(cfg) {
    lamSach(cfg);
    cfgHienTai = cfg;
    var mau = MAU[cfg.mau] ? cfg.mau : 'song-hy';
    cfg.mau = mau;
    cfg.chuRe = cfg.chuRe || { ten: 'Chú rể' }; cfg.coDau = cfg.coDau || { ten: 'Cô dâu' };
    var goc = document.documentElement, hu = caiDat(cfg);
    goc.setAttribute('data-mau', mau);
    goc.setAttribute('data-cuon', GIAM_CHUYEN_DONG ? 'khong' : hu.cuon);
    goc.setAttribute('data-mo-bia', hu.moBia);
    if (hu.mauNhan) goc.style.setProperty('--nhan', hu.mauNhan); else goc.style.removeProperty('--nhan');
    goc.style.fontSize = { nho: '93.75%', lon: '109%' }[hu.coChu] || '';
    if (hu.fontTen) goc.style.setProperty('--font-ten', FONT_TEN[hu.fontTen][0]); else goc.style.removeProperty('--font-ten');
    if (hu.fontChu) goc.style.setProperty('--font-chu', FONT_CHU[hu.fontChu][0]); else goc.style.removeProperty('--font-chu');
    // co cỡ tên theo độ dài; phông viết tay thì không ép in hoa (hien-dai, toi-gian)
    var doDaiTen = Math.max(String(cfg.chuRe.ten || '').length, String(cfg.coDau.ten || '').length);
    goc.style.setProperty('--tl-dai', doDaiTen > 18 ? .78 : doDaiTen > 14 ? .86 : doDaiTen > 10 ? .94 : 1);
    goc.toggleAttribute('data-ten-viet-tay', !!hu.fontTen && /cursive/.test(FONT_TEN[hu.fontTen][0]));
    datNen(mau);
    napFont(mau, [hu.fontTen && FONT_TEN[hu.fontTen][1], hu.fontChu && FONT_CHU[hu.fontChu][1]]);
    if (!LA_XEM_TRUOC) document.title = 'Thiệp mời cưới ' + cfg.chuRe.ten + ' & ' + cfg.coDau.ten;
    var khach = tenKhach();
    var app = document.getElementById('app');
    app.innerHTML =
      (daMoThiep ? '' : phanBia(cfg, khach)) +
      '<main class="thiep">' + phanDau(cfg) + ngan(mau) + phanLoiMoi(cfg, khach) + ngan(mau) +
      phanSuKien(cfg) + phanDemNguoc(cfg) + phanChuyenTinh(cfg) + phanAlbum(cfg) +
      phanXacNhan(cfg, khach) + phanLuuBut(cfg) + phanMungCuoi(cfg) + phanNhacYT(cfg) + phanDsLoiChuc(cfg) + phanCuoi(cfg) + '</main>' +
      (cfg.nhac && cfg.nhac.src ? '<button class="nut-nhac" id="nut-nhac" type="button" aria-label="Bật nhạc" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(.6 .4)"><path d="M9 17V6.2l10-2V15"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></g></svg></button>' : '') +
      '<div class="xem-anh" id="xem-anh" hidden><button class="xa-dong" aria-label="Đóng">×</button><button class="xa-truoc" aria-label="Ảnh trước">‹</button><img alt=""><button class="xa-sau" aria-label="Ảnh sau">›</button></div>';
    ganSuKien(cfg);
    ganHuongAnh(app);
    var vtBia = viTriHopLe(cfg.anh && cfg.anh.viTriBia);
    if (vtBia && cfg.anh.bia) app.querySelectorAll('img[fetchpriority="high"]').forEach(function (im) { if (im.getAttribute('src') === cfg.anh.bia) im.style.objectPosition = vtBia; });
    hieuUngCuon(hu);
    hieuUngBay(hu);
  }


  /* Gắn lớp theo tỉ lệ thật của ảnh lên khung chứa để CSS chọn khung hợp: ảnh ngang không bị ép khung dọc rồi cắt mất người hai bên,
     ảnh dọc trong khung ngang (chuyện tình) được khung dọc để không mất mặt. --nen = chính ảnh đó, làm nền mờ cho album trình chiếu. */
  var KHUNG_ANH = '.dau-anh, .vk-khung, .vh-anh, .album-o, .tg-khung';
  function ganHuongAnh(goc) {
    goc.querySelectorAll('.dau-anh img, .vk-khung img, .vh-anh img, .album-o img, .tg-khung img').forEach(function (im) {
      function xet() {
        if (!im.naturalWidth) return;
        var r = im.naturalWidth / im.naturalHeight, o = im.parentNode.closest(KHUNG_ANH); if (!o) return;
        o.classList.toggle('anh-ngang', r > 1.15);
        o.classList.toggle('anh-vuong', r >= .87 && r <= 1.15);
        o.classList.toggle('anh-doc', r < .87);
        o.style.setProperty('--nen', 'url("' + (im.currentSrc || im.src).replace(/"/g, '%22') + '")');
        o.style.setProperty('--r', Math.max(.5, Math.min(2.4, r)).toFixed(3)); // tỉ lệ thật, dùng cho album theo tỉ lệ ảnh
      }
      if (im.complete) xet(); else im.addEventListener('load', xet, { once: true });
    });
  }

  /* ---------- Hoạ tiết nền mờ cho từng mẫu (vẽ bằng SVG, lặp thành ô) ---------- */
  var HOA_TIET = {
    la: function () {
      var h = '<path d="M-46 46C-18 20 8 -6 46 -46"/>';
      [[-30, 30, -20], [-14, 14, 160], [2, -2, -25], [18, -18, 155], [32, -32, -30]].forEach(function (p) {
        h += '<path transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')" d="M0 0C6 -9 20 -9 28 0C20 9 6 9 0 0ZM0 0H22"/>';
      });
      return h;
    },
    hoa5: function () {
      var h = '';
      for (var i = 0; i < 5; i++) h += '<ellipse cy="-9" rx="5.5" ry="9" transform="rotate(' + i * 72 + ')"/>';
      return h + '<circle r="3"/>';
    },
    may: function () { // mây cuộn: các vòng có vân xoắn, chân mây và đuôi mây
      function xoan(cx, cy, r) {
        return 'M' + (cx + r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 0 0 ' + (cx - r) + ' ' + cy + 'A' + (r * .7) + ' ' + (r * .7) + ' 0 0 0 ' + (cx + r * .4) + ' ' + cy +
          'A' + (r * .3) + ' ' + (r * .3) + ' 0 0 0 ' + (cx - r * .2) + ' ' + cy;
      }
      return '<path d="M-26 8A9 9 0 0 1 -12 -3A12 12 0 0 1 14 -6A9 9 0 0 1 28 8Z"/>' +
        '<path d="' + xoan(-17, 2, 6) + xoan(1, -2, 8) + xoan(19, 3, 5.5) + '"/>' +
        '<path d="M-26 8C-34 9 -40 4 -48 7C-52 9 -51 13 -47 13M28 8C36 9 42 5 50 8"/>';
    },
    gam: function () { // hoa văn gấm đối xứng (mẫu Cổ Điển)
      return '<path d="M0 -20C7 -14 7 -5 0 0C-7 -5 -7 -14 0 -20Z"/>' +
        '<path d="M0 0C9 2 16 -4 14 -11C12 -16 5 -14 7 -9M0 0C-9 2 -16 -4 -14 -11C-12 -16 -5 -14 -7 -9"/>' +
        '<path d="M0 0V13M-7 13H7M0 13C5 17 5 22 0 25C-5 22 -5 17 0 13Z"/>' +
        '<path d="M-14 4C-18 8 -18 13 -14 16M14 4C18 8 18 13 14 16"/><circle cy="-9" r="1.6" fill="currentColor"/>';
    },
    hy: function () { return '<text text-anchor="middle" dominant-baseline="central" font-size="30" font-family="serif" stroke="none" fill="currentColor">囍</text>'; },
    sao: function () { // sao lấp lánh nhỏ, chủ yếu là chấm — không tạo vết to sau chữ
      var s4 = function (x, y, r) { return '<path transform="translate(' + x + ' ' + y + ')" stroke="none" fill="currentColor" d="M0 ' + (-r) + 'Q' + (r * .12) + ' ' + (-r * .12) + ' ' + r + ' 0Q' + (r * .12) + ' ' + (r * .12) + ' 0 ' + r + 'Q' + (-r * .12) + ' ' + (r * .12) + ' ' + (-r) + ' 0Q' + (-r * .12) + ' ' + (-r * .12) + ' 0 ' + (-r) + 'Z"/>'; };
      return s4(0, 0, 3.6) + s4(24, -16, 1.8) + '<circle cx="22" cy="14" r=".9" fill="currentColor" stroke="none"/><circle cx="-18" cy="18" r=".7" fill="currentColor" stroke="none"/><circle cx="-24" cy="-14" r=".6" fill="currentColor" stroke="none"/>';
    },
    mai: function () {
      var h = '<path d="M-60 40C-30 30 -10 10 10 4S44 -10 60 -36M-20 22C-22 6 -16 -8 -4 -18M24 -2C34 6 44 8 56 6"/>';
      [[10, 4], [-4, -18], [56, 6], [-36, 30], [44, -22]].forEach(function (p, i) {
        h += '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + (i % 2 ? .7 : .9) + ')">';
        for (var k = 0; k < 5; k++) h += '<circle cy="-5" r="4" transform="rotate(' + k * 72 + ')"/>';
        h += '</g>';
      });
      [[-46, 20], [30, -16], [-10, 10], [62, -40], [-28, 2], [36, 10]].forEach(function (p) { h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="currentColor"/>'; });
      return h;
    },
    chuong: function () {
      var h = '<path d="M-30 40C-28 0 -6 -26 30 -34"/>';
      [[-24, 8], [-12, -10], [4, -22], [20, -30]].forEach(function (p) {
        h += '<path d="M' + p[0] + ' ' + p[1] + 'v6"/><path transform="translate(' + p[0] + ' ' + (p[1] + 6) + ')" d="M-5 8C-5 2 -3 0 0 0S5 2 5 8C3 6 1 9 0 7C-1 9 -3 6 -5 8Z"/>';
      });
      return h + '<path d="M-30 40C-40 20 -40 0 -32 -14C-24 6 -24 24 -30 40Z"/>';
    },
    hong: function () {
      return '<path d="M0 0m-3 0a3 3 0 1 1 6 0a6 6 0 1 1 -11 0a9 9 0 1 1 17 0a12 12 0 1 1 -23 1"/><path d="M8 12C16 22 26 26 36 24M16 18C20 12 28 12 30 16C26 20 20 20 16 18Z"/>';
    },
    'hinh-hoc': function () { return '<path d="M-5 0H5M0 -5V5"/>'; }, // lưới dấu cộng đều (Hiện Đại), không còn que chéo như vết xước
    luoi: function () {
      return '<path d="M0 -24L24 0L0 24L-24 0Z"/><path d="M0 -8C4 -4 4 4 0 8C-4 4 -4 -4 0 -8ZM-8 0C-4 -4 4 -4 8 0C4 4 -4 4 -8 0Z"/>';
    },
    chi: function () { return '<path d="M-60 10C-40 -10 -20 30 0 10S40 -10 60 10"/><path d="M0 10m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M0 15v10"/>'; }
  };
  var NEN_MAU = {
    'song-hy': { m: ['may'], c: '#c9962f', o: .08, bia: ['#f2c25b', .07], cuoi: ['#f2c25b', .08] }, // bỏ 囍 lặp: đè chữ
    'toi-gian': { m: ['la'], c: '#8c8c8c', o: .045 },
    'hoa-pastel': { m: ['hoa5', 'la'], c: '#e08aa8', o: .09 },
    'co-dien': { m: ['gam'], c: '#8a6a40', o: .065, bia: ['#8a6a40', .06], deu: true },
    'hien-dai': { m: ['hinh-hoc'], c: '#c2522d', o: .08, deu: true, bia: ['#ffffff', .07], cuoi: ['#ffffff', .06] },
    'han-quoc': { m: ['la', 'hoa5'], c: '#b0948a', o: .09, bia: ['#b0948a', .08] },
    'vuon-xanh': { m: ['la'], c: '#6f8a5f', o: .06, bia: ['#6f8a5f', .06] },
    'dem-sao': { m: ['sao'], c: '#f3dc9e', o: .1, bia: ['#f3dc9e', .12] },
    'linh-lan': { m: ['chuong', 'la'], c: '#6f8a5f', o: .1, bia: ['#4f6b45', .09] },
    'do-do': { m: ['hong', 'la'], c: '#6e1423', o: .07, bia: ['#f6e7d8', .07] },
    'xanh-reu': { m: ['la'], c: '#35573f', o: .05, bia: ['#fdf6e8', .06], cuoi: ['#fdf6e8', .06] },
    'song-hac': { m: ['may'], c: '#c99a3e', o: .13, bia: ['#f2c25b', .1], cuoi: ['#ffe3a3', .1] },
    'to-duyen': { m: ['chi', 'hoa5'], c: '#b8202c', o: .07, bia: ['#b8202c', .06] },
    'vuon-kinh': { m: ['la', 'hoa5'], c: '#3e5b3b', o: .08, bia: ['#ffffff', .16] },
    'mai-lan': { m: ['mai'], c: '#7d1a2e', o: .05, bia: ['#e2bf78', .08], cuoi: ['#e2bf78', .06] },
    'vong-hoa': { m: ['hoa5', 'la'], c: '#a88290', o: .1 },
    'thu-moi': { m: ['chuong', 'la'], c: '#8f8168', o: .055, bia: ['#8f8168', .05] },
    'anh-lon': { m: ['hoa5'], c: '#9b7b5b', o: .05 }
  };
  /* 6 vị trí rải đều trong ô 320×320, mỗi vị trí một hoạ tiết xoay khác nhau */
  var VI_TRI_NEN = [[70, 60, -15, 1.25], [230, 40, 30, 1], [160, 150, 70, 1.4], [40, 220, 160, 1.05], [270, 230, -60, 1.25], [150, 290, 20, .95]];
  var GIU_THANG = { may: 1, hy: 1, sao: 1, gam: 1, 'hinh-hoc': 1 }; // hoạ tiết có chiều (chữ, mây, sao, gấm, lưới) không xoay
  // lưới đều so le cho hoa văn gấm (ô 320: 4 hàng, hàng lẻ dịch nửa ô)
  var LUOI_DEU = (function () { var d = []; for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) d.push([c * 80 + (r % 2 ? 40 : 0), r * 80 + 40, 0, .95]); return d; })();
  function anhNen(mau, mauVe, doMo) {
    var cf = NEN_MAU[mau]; if (!cf) return '';
    var nd = (cf.deu ? LUOI_DEU : VI_TRI_NEN).map(function (p, i) {
      var m = cf.m[i % cf.m.length];
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (GIU_THANG[m] ? 0 : p[2]) + ') scale(' + p[3] + ')">' + HOA_TIET[m]() + '</g>';
    }).join('');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 320 320" color="' + mauVe + '"><g fill="none" stroke="' + mauVe + '" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" opacity="' + Math.min(doMo * 1.6, .3).toFixed(3) + '">' + nd + '</g></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function datNen(mau) {
    var cf = NEN_MAU[mau], g = document.documentElement.style;
    ['--nen-giay', '--nen-bia', '--nen-cuoi'].forEach(function (k) { g.removeProperty(k); });
    if (!cf) return;
    g.setProperty('--nen-giay', anhNen(mau, cf.c, cf.o));
    g.setProperty('--nen-bia', cf.bia ? anhNen(mau, cf.bia[0], cf.bia[1]) : anhNen(mau, cf.c, cf.o));
    if (cf.cuoi) g.setProperty('--nen-cuoi', anhNen(mau, cf.cuoi[0], cf.cuoi[1]));
  }

  function napFont(mau, them) {
    var id = 'font-mau', href = 'https://fonts.googleapis.com/css2?family=' + MAU[mau].font +
      (them || []).filter(Boolean).map(function (f) { return '&family=' + f; }).join('') + '&display=swap';
    var l = document.getElementById(id);
    if (l && l.getAttribute('href') === href) return;
    if (!l) { l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; document.head.appendChild(l); }
    l.href = href;
  }

  var daGanCuonNhac = false, henNhacCuon = 0;
  function ganSuKien(cfg) {
    // bìa thiệp
    var bia = document.getElementById('bia');
    if (bia) {
      document.body.classList.add('dang-bia');
      document.getElementById('nut-mo').addEventListener('click', function () {
        daMoThiep = true; bia.classList.add('mo'); document.body.classList.remove('dang-bia');
        if (caiDat(cfg).banTim) banTim(this);
        if (cfg.nhac && cfg.nhac.tuPhat !== false) batNhac(true);
        setTimeout(function () { bia.remove(); }, 1100);
      });
      var nutBt = document.getElementById('bt-mo');
      if (nutBt) nutBt.addEventListener('click', function () {
        // thiệp bắt đầu thu nhỏ ở giữa phong thư: đo khoảng lệch từ tâm thiệp tới tâm phong thư
        var the = bia.querySelector('.bia-noi-dung'), a = the.getBoundingClientRect(), b = bia.querySelector('.bt-bi').getBoundingClientRect();
        the.style.setProperty('--dy', Math.round(b.top + b.height / 2 - a.top - a.height / 2) + 'px');
        bia.classList.add('bt-mo-ra');
        setTimeout(function () { document.getElementById('nut-mo').focus({ preventScroll: true }); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2400);
      });
    } else document.body.classList.remove('dang-bia');

    // nhạc
    if (cfg.nhac && cfg.nhac.src) {
      var yt = ytId(cfg.nhac.src);
      if (!nhac || nhac.getAttribute('data-src') !== (yt ? 'yt:' + yt : cfg.nhac.src)) {
        if (nhac) nhac.pause();
        if (yt) nhac = taoNhacYT(yt);
        else { nhac = new Audio(cfg.nhac.src); nhac.loop = true; nhac.preload = 'none'; nhac.setAttribute('data-src', cfg.nhac.src); }
      }
      if (yt) nhac.gan(document.getElementById('yt-nhac'));
      var nn = document.getElementById('nut-nhac');
      capNhatNutNhac();
      nn.addEventListener('click', function () { batNhac(nhac.paused); });
      if (!daGanCuonNhac) { // nút nhạc mờ đi khi khách đang cuộn đọc, đỡ che chữ (gắn một lần, trang dựng lại vẫn dùng chung)
        daGanCuonNhac = true;
        window.addEventListener('scroll', function () {
          var n = document.getElementById('nut-nhac'); if (!n) return;
          n.classList.add('dang-cuon'); clearTimeout(henNhacCuon);
          henNhacCuon = setTimeout(function () { n.classList.remove('dang-cuon'); }, 700);
        }, { passive: true });
      }
    }

    // đếm ngược
    clearInterval(henGio);
    var dn = document.getElementById('dem-nguoc');
    if (dn) {
      var dich = +dn.getAttribute('data-ms'), o = dn.querySelectorAll('b');
      var chay = function () {
        var con = dich - Date.now();
        if (con <= 0) { dn.hidden = true; dn.nextElementSibling.hidden = false; clearInterval(henGio); return; }
        var s = Math.floor(con / 1000);
        o[0].textContent = Math.floor(s / 86400); o[1].textContent = hai(Math.floor(s % 86400 / 3600));
        o[2].textContent = hai(Math.floor(s % 3600 / 60)); o[3].textContent = hai(s % 60);
      };
      chay(); henGio = setInterval(chay, 1000);
    }

    // album + xem ảnh lớn
    var ds = (cfg.anh && cfg.anh.album) || [], xa = document.getElementById('xem-anh'), idx = 0;
    function hien(i) { idx = (i + ds.length) % ds.length; xa.querySelector('img').src = ds[idx]; xa.setAttribute('data-so', (idx + 1) + ' / ' + ds.length); xa.hidden = false; }
    document.querySelectorAll('.album-o:not(.cf-o):not(.tr-o)').forEach(function (b) { b.addEventListener('click', function () { hien(+b.dataset.i); }); });
    chayAlbum(hien);
    trinhChieu(cfg, caiDat(cfg));
    xa.querySelector('.xa-dong').onclick = function () { xa.hidden = true; };
    xa.querySelector('.xa-truoc').onclick = function () { hien(idx - 1); };
    xa.querySelector('.xa-sau').onclick = function () { hien(idx + 1); };
    xa.addEventListener('click', function (e) { if (e.target === xa) xa.hidden = true; });
    var x0 = null;
    xa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    xa.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) hien(idx + (dx < 0 ? 1 : -1)); x0 = null; });
    document.onkeydown = function (e) { if (xa.hidden) return; if (e.key === 'Escape') xa.hidden = true; if (e.key === 'ArrowLeft') hien(idx - 1); if (e.key === 'ArrowRight') hien(idx + 1); };

    // mừng cưới
    var nm = document.getElementById('nut-mung');
    if (nm) nm.addEventListener('click', function () {
      var q = document.getElementById('ds-qr'); q.hidden = !q.hidden; nm.setAttribute('aria-expanded', String(!q.hidden));
      nm.textContent = q.hidden ? 'Xem thông tin mừng cưới' : 'Ẩn thông tin mừng cưới';
    });
    document.querySelectorAll('.nut-chep').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.chep;
        (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { b.textContent = 'Đã sao chép'; },
          function () { prompt('Số tài khoản:', v); });
      });
    });

    // biểu mẫu
    var fx = document.getElementById('form-xn');
    if (fx) {
      var oSo = fx.querySelector('[name=soNguoi]');
      fx.querySelectorAll('[data-buoc]').forEach(function (b) {
        b.addEventListener('click', function () { oSo.value = Math.max(1, Math.min(20, (parseInt(oSo.value, 10) || 1) + +b.dataset.buoc)); });
      });
      oSo.addEventListener('change', function () { oSo.value = Math.max(1, Math.min(20, parseInt(oSo.value, 10) || 1)); });
      var anHien = function () { fx.classList.toggle('khong-du', fx.thamDu.value === 'khong'); };
      fx.querySelectorAll('[name=thamDu]').forEach(function (r) { r.addEventListener('change', anHien); });
      fx.addEventListener('reset', function () { setTimeout(anHien, 0); });
    }
    if (fx) fx.addEventListener('submit', function (e) {
      e.preventDefault(); var d = layForm(fx);
      if (!danhDauBatBuoc(fx)) return thongBao(fx, 'Vui lòng nhập họ và tên.', true);
      d.soNguoi = d.thamDu === 'co' ? d.soNguoi : '0';
      gui(cfg, 'rsvp', d, fx, d.thamDu === 'co' ? 'Cảm ơn quý khách đã xác nhận tham dự.' : 'Cảm ơn quý khách đã phản hồi.');
    });
    var fl = document.getElementById('form-lb');
    if (fl) {
      fl.addEventListener('submit', function (e) {
        e.preventDefault(); var d = layForm(fl);
        if (!danhDauBatBuoc(fl)) return thongBao(fl, 'Vui lòng nhập họ tên và lời chúc.', true);
        gui(cfg, 'luubut', d, fl, 'Cảm ơn quý khách đã gửi lời chúc.', function () {
          themLoiChuc([{ ten: d.ten, loiChuc: d.loiChuc, thoiGian: new Date().toISOString() }], true);
        });
      });
      taiLuuBut(cfg);
    }

  }

  /* ---------- hiệu ứng khi kéo xuống / kéo lên ---------- */
  var ioCuon = null, huongCuon = 1, yTruoc = 0, cuonHien = 'mo-dan';
  var CON = '.hai-ho .ho, .doi > *, .kinh-moi, .lich, .the-sk, .dn-o > div, .dong-tg li, .al-3d, .al-truot, .al-phim, .bieu-mau > *, .the-qr, #nut-mung, .tieu-de, .mo-ta';
  function hieuUngCuon(hu) {
    if (ioCuon) ioCuon.disconnect();
    cuonHien = GIAM_CHUYEN_DONG ? 'khong' : hu.cuon;
    var cac = document.querySelectorAll('.hien-dan');
    cac.forEach(function (sec, i) {
      sec.classList.add(i % 2 ? 'tu-phai' : 'tu-trai');
      sec.querySelectorAll(CON).forEach(function (c, j) { c.classList.add('hd-con', j % 2 ? 'hd-phai' : 'hd-trai'); c.style.setProperty('--i', Math.min(j, 8)); });
    });
    if (cuonHien === 'khong' || !('IntersectionObserver' in window)) { cac.forEach(function (x) { x.classList.add('hien'); }); return; }
    // Theo dõi một lớp bọc đứng yên, không theo dõi chính phần đang dịch chuyển: tránh vòng lặp
    // "ẩn → dịch ra ngoài → hiện → dịch vào → ẩn…" làm nội dung nhảy liên tục.
    cac.forEach(function (sec) {
      var boc = sec.parentNode.classList.contains('boc-cuon') ? sec.parentNode : null;
      if (!boc) { boc = document.createElement('div'); boc.className = 'boc-cuon'; sec.parentNode.insertBefore(boc, sec); boc.appendChild(sec); }
    });
    ioCuon = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var sec = x.target.firstElementChild; if (!sec) return;
        if (x.isIntersecting && (x.intersectionRatio >= 0.12 || x.boundingClientRect.height > innerHeight * 1.5)) sec.classList.add('hien');
        else if (!x.isIntersecting && hu.lapLai) sec.classList.remove('hien'); // chỉ ẩn khi đã ra hẳn khỏi màn hình
      });
    }, { threshold: [0, 0.12, 0.3] });
    document.querySelectorAll('.boc-cuon').forEach(function (b) { ioCuon.observe(b); });
    hieuUngChuyenTinh(hu);
    hieuUngAlbum(hu);
  }
  /* Album dạng lưới (lưới, so le, polaroid): từng ảnh trượt vào khi lọt vào màn hình — cột trái từ bên trái, cột phải
     từ bên phải, ảnh nằm giữa nổi lên từ dưới; kéo lên khỏi ảnh rồi kéo xuống lại thì chạy lại (nếu bật "Chạy lại khi kéo lên") */
  var ioAl = null;
  function hieuUngAlbum(hu) {
    if (ioAl) { ioAl.disconnect(); ioAl = null; }
    var khung = document.querySelector('.album-luoi'); if (!khung) return;
    var oS = [].slice.call(khung.querySelectorAll('.album-o'));
    khung.setAttribute('data-aa', hu.anhAlbum || 'hai-ben');
    oS.forEach(function (o) { o.classList.remove('al-cho', 'al-vao'); });
    if (cuonHien === 'khong' || hu.anhAlbum === 'khong' || !('IntersectionObserver' in window)) return;
    var rk = khung.getBoundingClientRect(), giua = rk.left + rk.width / 2;
    oS.forEach(function (o) {
      var r = o.getBoundingClientRect(), tam = r.left + r.width / 2, ben = tam < giua - r.width * .15 ? 'al-trai' : tam > giua + r.width * .15 ? 'al-phai' : 'al-duoi';
      o.classList.remove('al-trai', 'al-phai', 'al-duoi', 'al-vao');
      o.classList.add('al-cho', ben);
      o.style.setProperty('--tre', (ben === 'al-phai' ? 110 : 0) + 'ms');
      o.style.setProperty('--le', [].indexOf.call(o.parentNode.children, o) % 2 ? 1 : -1); // nghiêng trái/phải xen kẽ (kiểu Rơi nghiêng)
    });
    ioAl = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) x.target.classList.add('al-vao');
        else if (hu.lapLai && x.boundingClientRect.top > 0) x.target.classList.remove('al-vao'); // chỉ ẩn ảnh đã ra khỏi mép dưới
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    oS.forEach(function (o) { ioAl.observe(o); });
  }
  /* Chuyện tình yêu: từng cột mốc hiện riêng khi lọt vào màn hình (ảnh mở theo hướng kéo, nút nảy, chữ hiện dần),
     ảnh trôi nhẹ theo thanh cuộn */
  var ioTg = null, hen_tg = 0;
  function hieuUngChuyenTinh(hu) {
    if (ioTg) { ioTg.disconnect(); ioTg = null; }
    var muc = document.querySelectorAll('.dong-tg .tg-muc');
    if (!muc.length) return;
    if (cuonHien === 'khong' || !('IntersectionObserver' in window)) { muc.forEach(function (m) { m.classList.add('anh-hien'); }); return; }
    document.querySelector('.dong-tg').classList.add('tg-dong');
    ioTg = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var m = x.target;
        if (x.isIntersecting) {
          if (m.classList.contains('anh-hien')) return;
          m.classList.toggle('tu-tren', huongCuon < 0);
          m.classList.add('anh-hien');
          if (!hu.lapLai) ioTg.unobserve(m);
        } else if (hu.lapLai && (x.boundingClientRect.top > innerHeight || x.boundingClientRect.bottom < 0)) m.classList.remove('anh-hien');
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    muc.forEach(function (m) { ioTg.observe(m); });
    troiAnhTg();
  }
  function troiAnhTg() {
    hen_tg = 0;
    document.querySelectorAll('.tg-dong .tg-khung img').forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 … 1
      img.style.setProperty('--tg-y', (Math.max(-1, Math.min(1, p)) * -5).toFixed(2) + '%');
    });
  }
  window.addEventListener('scroll', function () {
    var y = window.scrollY, h = y > yTruoc ? 1 : y < yTruoc ? -1 : huongCuon;
    if (h !== huongCuon) { huongCuon = h; document.documentElement.style.setProperty('--huong', h); }
    yTruoc = y;
    if (cuonHien !== 'khong') { // ảnh đầu trôi chậm hơn nội dung
      var img = document.querySelector('.dau-anh img');
      if (img && y < innerHeight * 1.2) img.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0) scale(1.06)';
      if (!hen_tg && ioTg) hen_tg = requestAnimationFrame(troiAnhTg);
    }
  }, { passive: true });

  /* ---------- hoa, tim, lá, sao bay ---------- */
  var HINH = {
    hoa: '<path d="M10 0C15.5 5 15.5 13 10 20C4.5 13 4.5 5 10 0Z"/>',
    tim: '<path d="M10 18s-8-5-8-10.6A4.4 4.4 0 0 1 10 4.8a4.4 4.4 0 0 1 8 2.6C18 13 10 18 10 18z"/>',
    la: '<path d="M2 18C2 8 8 2 18 2C18 12 12 18 2 18Z"/><path d="M3 17L16 4" class="gan"/>',
    sao: '<path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8Z"/>',
    tuyet: '<circle cx="10" cy="10" r="7"/>'
  };
  function hieuUngBay(hu) {
    var cu = document.getElementById('lop-bay'); if (cu) cu.remove();
    if (!hu.bay || hu.bay === 'khong' || GIAM_CHUYEN_DONG) return;
    var n = Math.round(({ it: 9, vua: 16, nhieu: 28 }[hu.matDo] || 16) * (matchMedia('(max-width: 899px), (pointer: coarse)').matches ? .6 : 1)), lop = document.createElement('div'), html = '';
    lop.id = 'lop-bay'; lop.className = 'lop-bay'; lop.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) {
      var loai = hu.bay === 'hoa-tim' ? (i % 2 ? 'tim' : 'hoa') : hu.bay;
      var tg = (loai === 'sao' ? 3 + Math.random() * 4 : 9 + Math.random() * 10).toFixed(1);
      html += '<span class="bay bay-' + loai + ' mau-' + (i % 3) + '" style="left:' + (Math.random() * 96).toFixed(1) + '%;' +
        (loai === 'sao' ? 'top:' + (Math.random() * 94).toFixed(1) + '%;' : '') +
        '--kt:' + (loai === 'sao' ? 6 + Math.random() * 10 : 10 + Math.random() * 14).toFixed(0) + 'px;--tg:' + tg + 's;--tre:-' + (Math.random() * tg).toFixed(1) + 's;' +
        '--lac:' + (18 + Math.random() * 40).toFixed(0) * (Math.random() < .5 ? -1 : 1) + 'px;--troi:' + (Math.random() * 80 - 40).toFixed(0) + 'px;--xoay:' + (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 360).toFixed(0) + 'deg">' +
        '<i><svg viewBox="0 0 20 20">' + HINH[loai] + '</svg></i></span>';
    }
    lop.innerHTML = html;
    document.getElementById('app').appendChild(lop);
  }
  function banTim(nguon) { // chùm tim bung ra từ một nút
    if (GIAM_CHUYEN_DONG || !nguon || !nguon.getBoundingClientRect || !document.body.animate) return;
    var r = nguon.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (var i = 0; i < 16; i++) {
      var e = document.createElement('span'), goc = Math.PI * 2 * i / 16 + Math.random() * .4, xa = 70 + Math.random() * 90;
      e.className = 'tim-bung mau-' + (i % 3);
      e.innerHTML = '<svg viewBox="0 0 20 20">' + HINH.tim + '</svg>';
      e.style.left = x + 'px'; e.style.top = y + 'px';
      document.body.appendChild(e);
      e.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(goc) * xa + 'px), calc(-50% + ' + (Math.sin(goc) * xa - 40) + 'px)) scale(1)', opacity: .9, offset: .7 },
        { transform: 'translate(calc(-50% + ' + Math.cos(goc) * xa * 1.1 + 'px), calc(-50% + ' + (Math.sin(goc) * xa - 90) + 'px)) scale(.8)', opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(e);
    }
  }

  function batNhac(bat) {
    if (!nhac) return;
    nhac.onplay = nhac.onpause = capNhatNutNhac;
    if (bat) { var p = nhac.play(); if (p && p.catch) p.catch(function () {}); }
    else nhac.pause();
    setTimeout(capNhatNutNhac, 50);
  }
  function capNhatNutNhac() {
    var nn = document.getElementById('nut-nhac'); if (!nn || !nhac) return;
    var dangPhat = !nhac.paused;
    nn.classList.toggle('dang-phat', dangPhat);
    nn.setAttribute('aria-pressed', String(dangPhat));
    nn.setAttribute('aria-label', dangPhat ? 'Tắt nhạc' : 'Bật nhạc');
  }

  function layForm(f) {
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); }); return d;
  }
  // tô đỏ ô bắt buộc còn trống, đưa con trỏ tới ô đầu tiên; nhập lại thì bỏ tô đỏ
  function danhDauBatBuoc(f) {
    var dau = null;
    f.querySelectorAll('[required]').forEach(function (i) {
      var trong = !String(i.value || '').trim(), o = i.closest('label');
      if (o) o.classList.toggle('o-loi', trong);
      i.setAttribute('aria-invalid', trong ? 'true' : 'false');
      if (trong && !dau) dau = i;
      if (!i.dataset.coNghe) { i.dataset.coNghe = '1'; i.addEventListener('input', function () { if (o) o.classList.remove('o-loi'); i.setAttribute('aria-invalid', 'false'); }); }
    });
    if (dau) dau.focus();
    return !dau;
  }
  function thongBao(f, s, loi) { var p = f.querySelector('.tb'); p.textContent = s; p.classList.toggle('loi', !!loi); }

  function gui(cfg, loai, d, f, ok, xong) {
    if (d.website) return; // bẫy spam
    delete d.website;
    var nut = f.querySelector('button[type=submit]'); nut.disabled = true; nut.classList.add('dang-tai');
    var goi = { loai: loai, id: cfg.id, khach: tenKhach() };
    Object.keys(d).forEach(function (k) { goi[k] = d[k]; });
    var url = apiUrl(cfg);
    var p;
    if (!url || LA_XEM_TRUOC) { // chế độ thử: lưu trong trình duyệt
      var key = 'thiep:' + cfg.id + ':' + loai, cu = [];
      try { cu = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
      goi.thoiGian = new Date().toISOString(); cu.push(goi);
      try { localStorage.setItem(key, JSON.stringify(cu)); } catch (e) {}
      p = Promise.resolve();
    } else {
      // máy chủ tạm bận (nhiều khách gửi cùng lúc) thì thử lại tối đa 2 lần; lỗi do thiệp khoá, hết hạn thì không thử lại
      var lan = 0, mot = function () {
        return fetch(url, { method: 'POST', body: JSON.stringify(goi) }).then(function (r) { return r.json(); })
          .then(function (j) { if (!j.ok) { var e = new Error(j.loi || 'loi'); e.coDinh = /khoá|hết hạn|không tồn tại|thiếu/i.test(j.loi || ''); throw e; } });
      };
      var thu = function () {
        return mot().catch(function (e) {
          if (e.coDinh || ++lan > 2) throw e;
          return new Promise(function (ok) { setTimeout(ok, 1500 * lan + Math.random() * 700); }).then(thu);
        });
      };
      p = thu();
    }
    p.then(function () { thongBao(f, ok); f.reset(); if (xong) xong(); if (caiDat(cfg).banTim) banTim(nut); })
      .catch(function (e) { thongBao(f, e && e.coDinh ? e.message : 'Chưa gửi được, vui lòng thử lại sau.', true); })
      .then(function () { nut.disabled = false; nut.classList.remove('dang-tai'); });
  }

  function taiLuuBut(cfg) {
    var mau = (cfg.luuBut && cfg.luuBut.mau) || [];
    var url = apiUrl(cfg);
    if (!url || LA_XEM_TRUOC) {
      var cu = []; try { cu = JSON.parse(localStorage.getItem('thiep:' + cfg.id + ':luubut') || '[]'); } catch (e) {}
      themLoiChuc(mau.concat(cu).reverse());
      return;
    }
    fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'action=luubut&id=' + encodeURIComponent(cfg.id))
      .then(function (r) { return r.json(); })
      .then(function (j) { var ds = ((j && j.duLieu) || []).reverse(); themLoiChuc(ds.length ? ds : mau.slice().reverse()); })
      .catch(function () { themLoiChuc(mau.slice().reverse()); });
  }
  var LC_MOI_LAN = 6;
  function ngayLC(t) {
    var d = t ? new Date(t) : null;
    return d && !isNaN(d) ? hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + '/' + d.getFullYear() : '';
  }
  function themLoiChuc(ds, len) { // len = true: thêm lời chúc vừa gửi lên đầu danh sách
    var box = document.getElementById('ds-lb'); if (!box) return;
    var html = ds.map(function (x) {
      var ngay = ngayLC(x.thoiGian);
      return '<blockquote class="loi-chuc"><p>' + nl2br(x.loiChuc) + '</p><footer><cite>' + esc(x.ten) + '</cite>' +
        (ngay ? '<time>' + ngay + '</time>' : '') + '</footer></blockquote>';
    }).join('');
    if (len) box.insertAdjacentHTML('afterbegin', html); else box.innerHTML = html;
    var tat = box.children, n = tat.length, nut = document.getElementById('lb-them'), dem = document.getElementById('lb-dem');
    var hien = len ? +(box.getAttribute('data-hien') || LC_MOI_LAN) + ds.length : LC_MOI_LAN;
    function capNhat() {
      for (var i = 0; i < n; i++) tat[i].hidden = i >= hien;
      box.setAttribute('data-hien', hien);
      if (nut) { nut.hidden = n <= hien; nut.textContent = 'Xem thêm lời chúc (' + Math.max(0, n - hien) + ')'; }
    }
    capNhat();
    if (nut) nut.onclick = function () { hien += LC_MOI_LAN * 2; capNhat(); };
    if (dem) dem.classList.remove('dang-tai');
    if (dem) dem.textContent = n ? n + ' lời chúc gửi tới cô dâu và chú rể.' : 'Chưa có lời chúc. Quý khách có thể gửi lời chúc ở mục Sổ lưu bút.';
  }

  /* ---------- khởi động ---------- */
  var nguon = document.getElementById('du-lieu-thiep');
  if (!nguon && !LA_XEM_TRUOC && qs.get('id')) taiOnline(qs.get('id'));
  function taiOnline(id) { // thiệp khách tự làm ở /tao-thiep/, đọc từ máy chủ Apps Script
    var app = document.getElementById('app'), url = apiUrl({});
    function bao(s) { app.innerHTML = '<p class="bao-tai' + (/^Đang/.test(s) ? ' dang-tai' : '') + '">' + esc(s) + '</p>'; }
    if (!url) return bao('Trang thiệp chưa được kết nối máy chủ.');
    bao('Đang mở thiệp…');
    fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'action=thiep&id=' + encodeURIComponent(id))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok || !j.duLieu) throw new Error(j.loi);
        var cfg = j.duLieu; cfg.id = id;
        if (qs.get('mau') && MAU[qs.get('mau')]) cfg.mau = qs.get('mau');
        banThu = !!j.thu;
        dung(cfg);
        if (banThu) daiXemThu();
        var cs = cfg.chiaSe || {};
        document.title = cs.tieuDe || document.title;
      })
      .catch(function (e) { bao(e && /hết hạn|tạm khoá/.test(e.message) ? e.message : 'Không tìm thấy thiệp. Vui lòng kiểm tra lại đường link.'); });
  }
  function daiXemThu() { // dải cố định trên thiệp dùng thử, dẫn về trang bán hàng
    if (document.getElementById('dai-thu')) return;
    var ch = window.CAU_HINH || {}, d = document.createElement('div');
    d.id = 'dai-thu'; d.className = 'dai-thu'; d.setAttribute('role', 'note');
    d.innerHTML = '<span>Bản xem thử</span><a href="' + esc(ch.duongDanCuaHang || '/') + '" target="_blank" rel="noopener" title="' + esc(ch.tenCuaHang || '') + '">Tạo thiệp như thế này</a>';
    document.body.appendChild(d);
  }
  if (nguon) {
    try {
      var cfg = JSON.parse(nguon.textContent);
      if (qs.get('mau') && MAU[qs.get('mau')]) cfg.mau = qs.get('mau');
      dung(cfg);
    } catch (e) { document.getElementById('app').textContent = 'Không đọc được dữ liệu thiệp.'; console.error(e); }
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.loai !== 'thiep') return;
    if (typeof e.data.moThiep === 'boolean') daMoThiep = e.data.moThiep;
    var y = window.scrollY;
    dung(JSON.parse(JSON.stringify(e.data.duLieu)));
    window.scrollTo(0, y);
  });
  if (LA_XEM_TRUOC && window.parent !== window) window.parent.postMessage({ loai: 'san-sang' }, location.origin);
})();
