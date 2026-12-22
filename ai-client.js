/* TST AI 工具 · 客户端皮肤
 * 客户端 WebView（embed=1 或 client=1）里把页面换成客户端版式：
 * 去掉官网标题区，控件按客户端尺度收紧，气泡与卡片贴齐屏幕。
 */
(function () {
  'use strict';

  function on() {
    try {
      return /(^|[?&])(embed|client)=1/.test(location.search);
    } catch (e) { return false; }
  }

  var CSS = ''
    + '#ai.ai-client .ai-head{margin:0 0 8px;gap:6px;justify-content:flex-end}'
    + '#ai.ai-client .ai-head .ttl{display:none}'
    + '#ai.ai-client .ai-head .sub{flex:1 1 100%;order:1;font-size:11.5px;line-height:1.6;min-width:0}'
    + '#ai.ai-client .ai-head>button,#ai.ai-client .ai-head>span{order:2}'
    + '#ai.ai-client .ai-head .btn-ghost{padding:5px 10px;font-size:12px;border-radius:8px}'
    + '#ai.ai-client .ai-body{height:calc(100vh - 104px);min-height:300px}'
    + '#ai.ai-client .ai-main,#ai.ai-client .ai-side{border-radius:14px}'
    + '#ai.ai-client .ai-ctx{padding:7px 12px}'
    + '#ai.ai-client .ai-msgs{padding:12px 12px 4px}'
    + '#ai.ai-client .ai-m{margin-bottom:16px}'
    + '#ai.ai-client .ai-bubble{font-size:14px;line-height:1.78}'
    + '#ai.ai-client .ai-compose{padding:9px 10px 10px}'
    + '#ai.ai-client .ai-compose textarea{font-size:14px;min-height:56px;border-radius:10px}'
    + '#ai.ai-client .ai-bar .btn-primary,#ai.ai-client .ai-bar .btn-ghost{font-size:12.5px;padding:6px 12px}'
    + '#ai.ai-client .ai-modal{border-radius:14px}';

  function style() {
    if (document.getElementById('aiClientStyle')) return;
    var st = document.createElement('style');
    st.id = 'aiClientStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function mark() {
    var sec = document.getElementById('ai');
    if (!sec) return false;
    sec.classList.add('ai-client');
    style();
    var body = sec.querySelector('.ai-body');
    if (body) body.style.height = '';
    return true;
  }

  function boot() {
    if (!on()) return;
    mark();
    var n = 0;
    var t = setInterval(function () {
      mark();
      if (++n > 40) clearInterval(t);
    }, 250);
    window.addEventListener('load', mark);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
