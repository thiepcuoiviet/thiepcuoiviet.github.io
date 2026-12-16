/* Ô chọn tự thiết kế thay cho <select> mặc định của trình duyệt.
 * Giữ <select> gốc (ẩn) để biểu mẫu, sự kiện change và mã cũ (select.value = …) chạy như trước.
 * Bàn phím: Enter/Space/↓ mở; ↑ ↓ Home End di chuyển; Enter chọn; Esc đóng; gõ chữ để nhảy tới mục. */
(function () {
  'use strict';
  var MUI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var TICH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var st = document.createElement('style');
  st.textContent = [
    '.chon{position:relative;display:block;min-width:0}',
    '.chon>select{position:absolute!important;inset:0;opacity:0;pointer-events:none;width:100%;height:100%}',
    '.chon-nut{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:42px;padding:9px 12px;',
    'border:1px solid #d9cfc7;border-radius:10px;background:#fff;color:inherit;font:inherit;font-size:16px;text-align:left;cursor:pointer;transition:border-color .15s,box-shadow .15s}',
    '.chon-nut:hover{border-color:#c9b6ad}',
    '.chon-nut:focus{outline:none;border-color:#a8243a;box-shadow:0 0 0 3px rgba(168,36,58,.14)}',
    '.chon-nut[aria-expanded=true]{border-color:#a8243a;box-shadow:0 0 0 3px rgba(168,36,58,.14)}',
    '.chon-nut span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.chon-nut svg{width:18px;height:18px;flex:0 0 auto;fill:none;stroke:#8a7b73;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}',
    '.chon-nut[aria-expanded=true] svg{transform:rotate(180deg)}',
    '.chon-nut:disabled{opacity:.6;cursor:not-allowed}',
    '.chon-ds{position:fixed;z-index:1000;margin:0;padding:6px;list-style:none;background:#fff;border:1px solid #e7ddd5;border-radius:12px;',
    'box-shadow:0 14px 34px -10px rgba(35,28,27,.28),0 2px 6px rgba(35,28,27,.06);max-height:280px;overflow:auto;animation:chon-hien .14s ease-out}',
    '@keyframes chon-hien{from{opacity:0;transform:translateY(-4px)}}',
    '.chon-ds li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 10px;border-radius:8px;cursor:pointer;font-size:.92rem;color:#2b2523}',
    '.chon-ds li[aria-selected=true]{color:#a8243a;font-weight:600}',
    '.chon-ds li.dang{background:#fbeef0}',
    '.chon-ds li[aria-disabled=true]{opacity:.45;cursor:not-allowed}',
    '.chon-ds li svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}',
    '.chon-ds li[aria-selected=true] svg{visibility:visible}'
  ].join('');
  document.head.appendChild(st);

  var dem = 0, dangMo = null;
  var moTa = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var moTaChiSo = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');

  function gan(sel) {
    if (sel.dataset.daTuyBien || sel.multiple) return;
    sel.dataset.daTuyBien = '1';
    var id = 'chon-' + (++dem);
    var boc = document.createElement('span'); boc.className = 'chon';
    sel.parentNode.insertBefore(boc, sel); boc.appendChild(sel);
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var nut = document.createElement('button');
    nut.type = 'button'; nut.className = 'chon-nut';
    nut.setAttribute('aria-haspopup', 'listbox'); nut.setAttribute('aria-expanded', 'false');
    var nhan = sel.getAttribute('aria-label') || (sel.closest('label') && sel.closest('label').firstElementChild && sel.closest('label').firstElementChild.textContent.trim());
    if (nhan) nut.setAttribute('aria-label', nhan);
    nut.innerHTML = '<span></span>' + MUI;
    boc.appendChild(nut);
    var ds = null, chiSo = -1, chu = '', henChu;

    function veNut() {
      var o = sel.options[sel.selectedIndex];
      nut.firstChild.textContent = o ? o.textContent : '';
      nut.disabled = sel.disabled;
      if (nhan) nut.setAttribute('aria-label', nhan + ': ' + (o ? o.textContent : ''));
    }
    // cập nhật giao diện khi mã gán select.value / selectedIndex hoặc biểu mẫu reset
    Object.defineProperty(sel, 'value', { configurable: true, get: function () { return moTa.get.call(sel); }, set: function (v) { moTa.set.call(sel, v); veNut(); } });
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get: function () { return moTaChiSo.get.call(sel); }, set: function (v) { moTaChiSo.set.call(sel, v); veNut(); } });
    sel.addEventListener('change', veNut);
    if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(veNut, 0); });
    new MutationObserver(veNut).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });

    function datViTri() {
      var r = nut.getBoundingClientRect(), cao = Math.min(280, ds.scrollHeight + 2);
      var duoi = window.innerHeight - r.bottom, len = duoi < cao + 12 && r.top > duoi;
      ds.style.left = Math.max(8, Math.min(r.left, window.innerWidth - Math.max(r.width, 180) - 8)) + 'px';
      ds.style.minWidth = r.width + 'px';
      ds.style.top = len ? Math.max(8, r.top - cao - 6) + 'px' : (r.bottom + 6) + 'px';
    }
    function doiDang(i) {
      var li = ds.children; if (!li.length) return;
      i = Math.max(0, Math.min(li.length - 1, i));
      var buoc = i >= chiSo ? 1 : -1, tim = i;
      while (li[tim] && li[tim].getAttribute('aria-disabled') === 'true') tim += buoc;
      if (!li[tim]) return;
      if (li[chiSo]) li[chiSo].classList.remove('dang');
      chiSo = tim; li[chiSo].classList.add('dang');
      nut.setAttribute('aria-activedescendant', li[chiSo].id);
      li[chiSo].scrollIntoView({ block: 'nearest' });
    }
    function mo() {
      if (dangMo && dangMo !== dong) dangMo();
      if (ds || sel.disabled) return;
      ds = document.createElement('ul'); ds.className = 'chon-ds'; ds.id = id + '-ds'; ds.setAttribute('role', 'listbox');
      if (nhan) ds.setAttribute('aria-label', nhan);
      [].forEach.call(sel.options, function (o, i) {
        var li = document.createElement('li'); li.id = id + '-' + i; li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', i === sel.selectedIndex ? 'true' : 'false');
        if (o.disabled) li.setAttribute('aria-disabled', 'true');
        li.innerHTML = '<span></span>' + TICH; li.firstChild.textContent = o.textContent;
        li.addEventListener('mousedown', function (e) { e.preventDefault(); });
        li.addEventListener('click', function () { if (!o.disabled) chon(i); });
        li.addEventListener('mousemove', function () { if (chiSo !== i && !o.disabled) doiDang(i); });
        ds.appendChild(li);
      });
      (nut.closest('dialog[open]') || document.body).appendChild(ds);
      nut.setAttribute('aria-expanded', 'true'); nut.setAttribute('aria-controls', ds.id);
      datViTri(); chiSo = -1; doiDang(Math.max(0, sel.selectedIndex));
      dangMo = dong;
      setTimeout(function () { document.addEventListener('mousedown', ngoai, true); }, 0);
      window.addEventListener('resize', dong); window.addEventListener('scroll', cuon, true);
    }
    function dong() {
      if (!ds) return;
      ds.remove(); ds = null; chiSo = -1;
      nut.setAttribute('aria-expanded', 'false'); nut.removeAttribute('aria-activedescendant'); nut.removeAttribute('aria-controls');
      document.removeEventListener('mousedown', ngoai, true);
      window.removeEventListener('resize', dong); window.removeEventListener('scroll', cuon, true);
      if (dangMo === dong) dangMo = null;
    }
    function cuon(e) { if (ds && !ds.contains(e.target)) dong(); }
    function ngoai(e) { if (ds && !ds.contains(e.target) && e.target !== nut && !nut.contains(e.target)) dong(); }
    function chon(i) {
      var cu = sel.selectedIndex;
      moTaChiSo.set.call(sel, i); veNut(); dong(); nut.focus();
      if (cu !== i) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    nut.addEventListener('click', function () { if (ds) dong(); else mo(); });
    nut.addEventListener('keydown', function (e) {
      var k = e.key;
      if (!ds) {
        if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); mo(); }
        return;
      }
      if (k === 'ArrowDown') { e.preventDefault(); doiDang(chiSo + 1); }
      else if (k === 'ArrowUp') { e.preventDefault(); doiDang(chiSo - 1); }
      else if (k === 'Home') { e.preventDefault(); doiDang(0); }
      else if (k === 'End') { e.preventDefault(); doiDang(ds.children.length - 1); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (chiSo >= 0) chon(chiSo); }
      else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); dong(); }
      else if (k === 'Tab') dong();
      else if (k.length === 1) {
        clearTimeout(henChu); chu += k.toLowerCase(); henChu = setTimeout(function () { chu = ''; }, 600);
        for (var i = 0; i < sel.options.length; i++) if (sel.options[i].textContent.trim().toLowerCase().indexOf(chu) === 0) { doiDang(i); break; }
      }
    });
    // Esc trong hộp thoại: chỉ đóng danh sách, không đóng hộp
    var hop = nut.closest('dialog');
    if (hop) hop.addEventListener('cancel', function (e) { if (ds) { e.preventDefault(); dong(); } });
    var lbl = sel.closest('label');
    if (lbl) lbl.addEventListener('click', function (e) { if (e.target === lbl || e.target === lbl.firstElementChild) { e.preventDefault(); nut.focus(); } });
    veNut();
  }
  function chay() { document.querySelectorAll('select').forEach(gan); }
  window.tuyBienChon = chay;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay); else chay();
})();
