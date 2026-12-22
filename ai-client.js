/* TST AI 工具 · 客户端皮肤
 * 客户端 WebView（embed=1 或 client=1）改用客户端版式：
 * 去掉官网标题区，控件按客户端尺度收紧，气泡与卡片贴齐屏幕。
 * 页面渲染会重写 #ai 的 class，因此皮肤挂在 documentElement 上并用观察器维持。
 */
(function () {
  'use strict';

  var WANT = /(^|[?&])(embed|client|app)=1/.test(location.search || '');
  window.__tstAiClient = WANT ? 1 : 0;
  if (!WANT) return;

  var CSS = ''
    + 'html.tst-ai-client #ai{padding:8px 10px 0}'
    + 'html.tst-ai-client #ai .ai-head{margin:0 0 8px;gap:6px;justify-content:flex-end;flex-wrap:wrap}'
    + 'html.tst-ai-client #ai .ai-head .ttl{display:none!important}'
    + 'html.tst-ai-client #ai .ai-head .sub{flex:1 1 100%;order:1;font-size:11.5px;line-height:1.6;min-width:0;margin:0}'
    + 'html.tst-ai-client #ai .ai-head>button,html.tst-ai-client #ai .ai-head>span{order:2}'
    + 'html.tst-ai-client #ai .ai-head .btn-ghost{padding:5px 10px;font-size:12px;border-radius:8px}'
    + 'html.tst-ai-client #ai .ai-body{height:calc(100vh - 96px);min-height:280px}'
    + 'html.tst-ai-client #ai .ai-main,html.tst-ai-client #ai .ai-side{border-radius:14px}'
    + 'html.tst-ai-client #ai .ai-ctx{padding:7px 12px;border-radius:10px 10px 0 0}'
    + 'html.tst-ai-client #ai .ai-ctx .lbl{font-size:11.5px}'
    + 'html.tst-ai-client #ai .ai-msgs{padding:12px 12px 4px}'
    + 'html.tst-ai-client #ai .ai-m{margin-bottom:16px}'
    + 'html.tst-ai-client #ai .ai-bubble{font-size:14px;line-height:1.78;overflow-x:auto}'
    + 'html.tst-ai-client #ai .ai-bubble table{font-size:12.5px;margin:8px 0}'
    + 'html.tst-ai-client #ai .ai-bubble th,html.tst-ai-client #ai .ai-bubble td{padding:5px 8px}'
    + 'html.tst-ai-client #ai .ai-bubble pre{font-size:12px;padding:9px 10px}'
    + 'html.tst-ai-client #ai .ai-compose{padding:9px 10px 10px}'
    + 'html.tst-ai-client #ai .ai-compose textarea{font-size:14px;min-height:56px;border-radius:10px}'
    + 'html.tst-ai-client #ai .ai-bar{display:flex;flex-wrap:nowrap;gap:6px;align-items:center}'
    + 'html.tst-ai-client #ai .ai-bar .btn,html.tst-ai-client #ai .ai-bar .btn-ghost,html.tst-ai-client #ai .ai-bar .ai-attach{font-size:12.5px;padding:6px 11px;border-radius:9px;flex:0 0 auto}'
    + 'html.tst-ai-client #ai .ai-bar .ai-attach{order:1}'
    + 'html.tst-ai-client #ai .ai-bar #aiLibBtn{order:2}'
    + 'html.tst-ai-client #ai .ai-bar #aiExportBtn{order:3}'
    + 'html.tst-ai-client #ai .ai-bar .meta{order:4;flex:1 1 auto;min-width:0;font-size:11px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'html.tst-ai-client #ai .ai-bar #aiSend{order:9;margin-left:auto}'
    + 'html.tst-ai-client #ai .ai-bar #aiStop{order:10}'
    + 'html.tst-ai-client #ai .ai-modal{border-radius:14px}';

  function style() {
    if (document.getElementById('aiClientStyle')) return;
    var st = document.createElement('style');
    st.id = 'aiClientStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function mark() {
    var root = document.documentElement;
    if (!root.classList.contains('tst-ai-client')) root.classList.add('tst-ai-client');
    style();
    var sec = document.getElementById('ai');
    if (sec && !sec.classList.contains('ai-client')) sec.classList.add('ai-client');
    if (sec && sec.dataset.clientFit !== '1') {
      sec.dataset.clientFit = '1';
      var body = sec.querySelector('.ai-body');
      if (body) body.style.height = '';
    }
  }

  function boot() {
    mark();
    var n = 0;
    var t = setInterval(function () {
      mark();
      if (++n > 60) clearInterval(t);
    }, 250);
    try {
      new MutationObserver(mark).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    window.addEventListener('load', mark);
    window.addEventListener('resize', mark);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
