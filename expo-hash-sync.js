/* 博览会页以外的页面处于激活状态时，清掉地址栏里的 #expo，避免刷新落回博览会 */
(function () {
  'use strict';
  function sync() {
    var sec = document.getElementById('expo');
    if (!sec) return;
    if (sec.classList.contains('active')) return;
    if (location.hash.indexOf('#expo') !== 0) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('load', sync);
  setInterval(sync, 1200);
})();
