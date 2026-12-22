/* TST 悬浮导航
 * 站点头部改为悬浮胶囊：贴顶留边、圆角、投影，滚动后收紧。
 * 内嵌与客户端态不参与（那边由 ai-client.js 处理页面内导航）。
 */
(function () {
  'use strict';

  var EMBED = /(^|[?&])(embed|client|app)=1/.test(location.search || '');
  if (EMBED) return;

  var CSS = ''
    + 'html.tst-nav-float{--nav-float-pad:14px}'
    + 'html.tst-nav-float .site-header{top:var(--nav-float-pad);width:calc(100% - 28px);max-width:1300px;'
    + 'margin:0 auto;border-radius:18px;border:1px solid var(--border);'
    + 'box-shadow:0 8px 26px rgba(24,37,34,.09);'
    + 'transition:top .18s ease,box-shadow .18s ease,border-radius .18s ease,width .18s ease}'
    + 'html.tst-nav-float .site-header.is-scrolled{top:8px;border-radius:16px;'
    + 'box-shadow:0 14px 34px rgba(24,37,34,.16)}'
    + 'html.tst-nav-float .header-inner{padding:0 12px}'
    + 'html.tst-nav-float .nav-link{border-radius:999px;padding:6px 12px}'
    + 'html.tst-nav-float .nav-link.active{background:var(--hover)}'
    + 'html.tst-nav-float .nav-more>.nav-link{border-radius:999px}'
    + 'html.tst-nav-float .time-badge,html.tst-nav-float .feedback-btn{border-radius:999px}'
    + 'html.tst-nav-float .theme-toggle{border-radius:999px}'
    + 'html.tst-nav-float .more-menu{border-radius:14px;box-shadow:0 16px 40px rgba(24,37,34,.18)}';

  function style() {
    if (document.getElementById('tstNavFloatStyle')) return;
    var st = document.createElement('style');
    st.id = 'tstNavFloatStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function boot() {
    document.documentElement.classList.add('tst-nav-float');
    style();
    var header = document.querySelector('.site-header');
    if (!header) return;
    var last = window.pageYOffset || 0;
    function onScroll() {
      var y = window.pageYOffset || 0;
      header.classList.toggle('is-scrolled', y > 24);
      last = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
