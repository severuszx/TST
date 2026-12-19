/* 直达进入：地址含 #expo 或 ?p=expo 时，页面载入后强制切到博览会页，不落在官网首页 */
(function () {
  'use strict';
  var byHash = location.hash.indexOf('#expo') === 0;
  var byQuery = /(?:^|[?&])p=expo(?:&|$)/.test(location.search);
  if (!byHash && !byQuery) return;
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var sec = document.getElementById('expo');
    if (sec && sec.classList.contains('active')) { clearInterval(timer); return; }
    if (typeof window.switchPage === 'function') { try { window.switchPage('expo'); } catch (e) {} }
    if (tries > 48) clearInterval(timer);
  }, 120);
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#expo') === 0 && typeof window.switchPage === 'function') {
      try { window.switchPage('expo'); } catch (e) {}
    }
  });
})();
