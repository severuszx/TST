/* TST AI 工具 · 客户端皮肤
 * 客户端 WebView（embed=1 或 client=1）改用客户端版式：
 * 顶部动作改为悬浮胶囊导航，标题区只留一行状态，气泡与卡片贴齐屏幕。
 * 页面渲染会重写 #ai 的 class，因此皮肤挂在 documentElement 上并用观察器维持。
 */
(function () {
  'use strict';

  var WANT = /(^|[?&])(embed|client|app)=1/.test(location.search || '');
  window.__tstAiClient = WANT ? 1 : 0;
  if (!WANT) return;

  var CSS = ''
    + 'html.tst-ai-client #ai .ai-head{margin:0 0 4px;padding:0 2px;gap:6px;flex-wrap:nowrap;justify-content:flex-start}'
    + 'html.tst-ai-client #ai .ai-head .ttl{display:none!important}'
    + 'html.tst-ai-client #ai .ai-head .sub{flex:1 1 auto;order:1;font-size:11.5px;line-height:1.5;min-width:0;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'html.tst-ai-client #ai .ai-floatnav{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:80;display:flex;gap:6px;align-items:center;justify-content:flex-end;height:44px;padding:0 6px;border-radius:999px;background:rgba(248,250,248,.9);-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);border:1px solid #E4E9E5;box-shadow:0 10px 26px rgba(24,37,34,.12);transition:transform .22s ease,opacity .22s ease}'
    + 'html.tst-ai-client #ai .ai-floatnav.up{transform:translateY(-140%);opacity:0}'
    + 'html.tst-ai-client #ai .ai-floatnav .btn-ghost{font-size:12.5px;padding:6px 11px;border-radius:999px;background:transparent;border:1px solid transparent;color:#182522}'
    + 'html.tst-ai-client #ai .ai-floatnav .btn-ghost:active{background:#E7EDE8}'
    + 'html.tst-ai-client #ai .ai-floatnav .ai-pop{border-radius:12px}'
    + 'html.tst-ai-client #ai .ai-body{height:calc(100vh - 136px);min-height:260px}'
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
    + 'html.tst-ai-client #ai .ai-modal{border-radius:14px}'
    + 'html.tst-ai-client #ai{padding:58px 10px 0}';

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
    nav(sec);
  }

  function nav(sec) {
    var head = sec.querySelector('.ai-head');
    if (!head) return;
    var box = sec.querySelector('.ai-floatnav');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ai-floatnav';
      box.id = 'aiFloatNav';
      sec.insertBefore(box, sec.firstChild);
    }
    ['aiSideBtn', 'aiCfgBtn', 'aiPromptBtn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode !== box) box.appendChild(el);
    });
    var more = document.getElementById('aiMoreBtn');
    if (more && more.parentNode && more.parentNode.parentNode !== box) box.appendChild(more.parentNode);
    if (box.dataset.hook !== '1') {
      box.dataset.hook = '1';
      hook(box, sec);
    }
  }

  function hook(box, sec) {
    var last = 0;
    function onScroll(e) {
      var t = e && e.target;
      var y = (t && typeof t.scrollTop === 'number' && t !== document ? t.scrollTop : 0) || window.pageYOffset || 0;
      if (y > last + 10) box.classList.add('up');
      else if (y < last - 10) box.classList.remove('up');
      last = y;
    }
    var msgs = sec.querySelector('.ai-msgs');
    if (msgs) msgs.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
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
