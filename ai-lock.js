/* AI 工具客户端限定：官网 Web 不开放，仅在 TST 客户端 WebView（注入 TSTNative 桥接）内可用。
 * functions/ai-page.js.js 在缺少 TSTNative 时中断 ai-page.js，本脚本负责显示提示页并接管路由。
 */
(function () {
  'use strict';
  if (!window.__TST_AI_BLOCKED) return;
  var TITLE = 'AI 工具 - The Slow Tide';
  var GATE_HTML = '<div class="container"><div class="card" style="max-width:560px;margin:24px auto;padding:26px 24px;text-align:center">'
    + '<div style="font-size:17px;font-weight:600;color:var(--text);margin:0 0 10px">AI 工具仅在 TST 客户端内提供</div>'
    + '<p style="font-size:13.5px;line-height:1.9;color:var(--text-secondary);margin:0 0 18px">官网已下架该功能。安装 TST 安卓客户端后，在底部「工具」页打开 AI 工具。</p>'
    + '<a class="btn btn-primary" href="?p=download" style="text-decoration:none;display:inline-block">前往下载</a></div></div>';

  function gate() {
    var sec = document.getElementById('ai');
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'ai';
      sec.className = 'page';
      var anchor = document.getElementById('jubao') || document.getElementById('feedback') || document.getElementById('servers') || document.getElementById('event');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else document.body.appendChild(sec);
    }
    if (sec.getAttribute('data-gate') === '1') return sec;
    sec.setAttribute('data-gate', '1');
    sec.innerHTML = GATE_HTML;
    return sec;
  }

  function wrap() {
    if (window.__aiGateWrapped) return;
    var orig = window.switchPage;
    if (typeof orig !== 'function') return;
    window.__aiGateWrapped = true;
    window.switchPage = function (pid) {
      var r = orig.apply(this, arguments);
      var sec = document.getElementById('ai');
      if (pid === 'ai') {
        sec = gate();
        sec.classList.add('active');
        document.title = TITLE;
        try { window.scrollTo(0, 0); } catch (e) {}
      } else if (sec && sec.getAttribute('data-gate') === '1') {
        sec.classList.remove('active');
      }
      document.querySelectorAll('[data-nav="ai"]').forEach(function (nb) { nb.classList.toggle('active', pid === 'ai'); });
      return r;
    };
  }

  function open() {
    var h = (location.hash || '').replace(/^#/, '');
    var q = '';
    try { q = new URLSearchParams(location.search).get('p') || ''; } catch (e) {}
    if ((q === 'ai' || h === 'ai') && typeof window.switchPage === 'function') window.switchPage('ai');
  }

  function boot() {
    try {
      wrap();
      gate();
      open();
      window.addEventListener('hashchange', function () {
        if ((location.hash || '').replace(/^#/, '') === 'ai' && typeof window.switchPage === 'function') window.switchPage('ai');
      });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
