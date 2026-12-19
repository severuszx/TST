/* 非博览会页处于激活状态时，清除地址栏中的 #expo 与 p=expo，避免刷新回落到博览会 */
(function () {
  'use strict';
  function sync() {
    var sec = document.getElementById('expo');
    if (!sec) return;
    if (sec.classList.contains('active')) return;
    var dirty = false;
    var search = location.search;
    if (/(?:^|[?&])p=expo(?:&|$)/.test(search)) {
      var qs = search.replace(/^\?/, '').split('&').filter(function (kv) {
        return kv && kv.indexOf('p=expo') !== 0;
      });
      search = qs.length ? '?' + qs.join('&') : '';
      dirty = true;
    }
    if (location.hash.indexOf('#expo') === 0) dirty = true;
    if (!dirty) return;
    try { history.replaceState(null, '', location.pathname + search); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('load', sync);
  setInterval(sync, 1200);
})();
