/* Nút hiện/ẩn cho mọi ô mật khẩu (mật khẩu quản trị, mã sửa, mã quản lý) */
(function () {
  'use strict';
  var MAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var NHAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.3 2 12 2 12s3.6 7 10 7a10.6 10.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  var st = document.createElement('style');
  st.textContent = '.o-mat-khau{position:relative;display:block}.o-mat-khau input{padding-right:44px!important;width:100%}' +
    '.nut-mat{position:absolute;top:50%;right:6px;transform:translateY(-50%);width:34px;height:34px;display:grid;place-items:center;' +
    'border:0;border-radius:8px;background:transparent;color:#7a6d66;cursor:pointer;padding:0}' +
    '.nut-mat:hover{background:rgba(0,0,0,.05);color:#2b2523}.nut-mat:focus-visible{outline:2px solid #a8243a;outline-offset:1px}' +
    '.nut-mat svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
  document.head.appendChild(st);
  function gan(i) {
    if (i.dataset.coMat) return;
    i.dataset.coMat = '1';
    var boc = document.createElement('span'); boc.className = 'o-mat-khau';
    i.parentNode.insertBefore(boc, i); boc.appendChild(i);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nut-mat';
    var dat = function (hien) {
      i.type = hien ? 'text' : 'password';
      b.innerHTML = hien ? NHAM : MAT;
      b.setAttribute('aria-label', hien ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      b.title = hien ? 'Ẩn' : 'Hiện';
      b.setAttribute('aria-pressed', hien ? 'true' : 'false');
    };
    dat(false);
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var dau = i.selectionStart, cuoi = i.selectionEnd;
      dat(i.type === 'password'); i.focus();
      try { i.setSelectionRange(dau, cuoi); } catch (er) {}
    });
    boc.appendChild(b);
    // gửi form xong thì ẩn lại, tránh để lộ mật khẩu trên màn hình
    if (i.form) i.form.addEventListener('submit', function () { dat(false); });
  }
  function chay() { document.querySelectorAll('input[type=password]').forEach(gan); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay); else chay();
})();
