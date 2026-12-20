/* 首页博览会宣传弹窗：每日首访展示一次，原生 dialog 置顶，可关闭，可直达活动页 */
(function () {
  'use strict';
  var KEY = 'tst_expo_promo';
  var shown = false;

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function seen() {
    try { return localStorage.getItem(KEY) === today(); } catch (e) { return false; }
  }
  function mark() {
    try { localStorage.setItem(KEY, today()); } catch (e) {}
  }

  var css = ''
    + '#expoPromo{position:fixed;inset:0;margin:auto;padding:0;border:0;background:transparent;max-width:392px;width:calc(100% - 32px);max-height:92vh;overflow:visible}'
    + '#expoPromo:not([open]){display:none}'
    + '#expoPromo::backdrop{background:rgba(8,16,14,.58)}'
    + '#expoPromo .ep-card{position:relative;background:#F8FAF8;color:#182522;border:1px solid rgba(24,37,34,.14);border-radius:14px;box-shadow:0 24px 64px rgba(8,18,16,.34);overflow:hidden;max-height:92vh}'
    + '#expoPromo .ep-poster{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:#0f1f1c}'
    + '#expoPromo .ep-body{padding:18px 20px 20px}'
    + '#expoPromo .ep-kicker{font-size:11px;letter-spacing:.14em;color:#69766F;margin:0 0 8px}'
    + '#expoPromo h3{margin:0 0 10px;font-size:20px;line-height:1.3}'
    + '#expoPromo .ep-facts{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}'
    + '#expoPromo .ep-facts span{font-size:12px;padding:3px 8px;border-radius:999px;border:1px solid rgba(24,37,34,.16);color:#3d4a45}'
    + '#expoPromo p.ep-desc{margin:0 0 16px;font-size:13px;line-height:1.7;color:#4a574f}'
    + '#expoPromo .ep-acts{display:flex;gap:10px;align-items:stretch}'
    + '#expoPromo .ep-acts a,#expoPromo .ep-acts button{flex:1;font:inherit;font-size:14px;padding:10px 12px;border-radius:10px;cursor:pointer;text-align:center;text-decoration:none;border:1px solid transparent;line-height:1.35;display:flex;align-items:center;justify-content:center}'
    + '#expoPromo .ep-go{background:#182522;color:#F8FAF8}'
    + '#expoPromo .ep-later{background:transparent;color:#182522;border-color:rgba(24,37,34,.24)}'
    + '#expoPromo .ep-x{position:absolute;top:8px;right:8px;width:30px;height:30px;border-radius:50%;border:none;background:rgba(8,18,16,.55);color:#fff;font-size:16px;line-height:1;cursor:pointer}'
    + '[data-theme="dark"] #expoPromo .ep-card{background:#12201d;color:#E7EFEB;border-color:rgba(231,239,235,.16)}'
    + '[data-theme="dark"] #expoPromo h3,[data-theme="dark"] #expoPromo .ep-later{color:#E7EFEB}'
    + '[data-theme="dark"] #expoPromo p.ep-desc{color:#A9B6B0}'
    + '[data-theme="dark"] #expoPromo .ep-facts span{color:#C9D5CF;border-color:rgba(231,239,235,.22)}'
    + '[data-theme="dark"] #expoPromo .ep-go{background:#E7EFEB;color:#12201d}'
    + '[data-theme="dark"] #expoPromo .ep-later{border-color:rgba(231,239,235,.28)}'
    + '@media (max-width:480px){#expoPromo{width:calc(100% - 24px)}#expoPromo .ep-body{padding:16px}#expoPromo h3{font-size:18px}}';

  function style() {
    if (document.getElementById('expoPromoCss')) return;
    var s = document.createElement('style');
    s.id = 'expoPromoCss';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  function close() {
    var el = document.getElementById('expoPromo');
    if (!el) return;
    try { if (el.open) el.close(); else el.remove(); } catch (e) { el.remove(); }
    mark();
  }

  function build() {
    style();
    var dlg = document.createElement('dialog');
    dlg.id = 'expoPromo';
    dlg.setAttribute('aria-label', '机械博览会');
    dlg.innerHTML = ''
      + '<div class="ep-card">'
      + '<button class="ep-x" type="button" aria-label="关闭">&times;</button>'
      + '<img class="ep-poster" alt="机械博览会" width="1200" height="675" src="/expo-poster.svg">'
      + '<div class="ep-body">'
      + '<p class="ep-kicker">TST 山头 · 网易基岩版</p>'
      + '<h3>机械博览会</h3>'
      + '<div class="ep-facts"><span>仅限机械动力作品</span><span>投稿 12-21 至 12-25</span><span>投票 12-28 起</span></div>'
      + '<p class="ep-desc">自动化产线、传动结构、列车轨道、载具飞行器与实用机器均可投稿。投稿、审核、展示与投票全部在官网完成。</p>'
      + '<div class="ep-acts"><a class="ep-go" href="/?p=expo">进入活动页</a><button class="ep-later" type="button">关闭</button></div>'
      + '</div></div>';
    document.body.appendChild(dlg);

    var img = dlg.querySelector('.ep-poster');
    img.addEventListener('error', function () { img.style.display = 'none'; });
    dlg.querySelector('.ep-x').addEventListener('click', close);
    dlg.querySelector('.ep-later').addEventListener('click', close);
    dlg.querySelector('.ep-go').addEventListener('click', mark);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });

    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function maybeShow() {
    if (shown || seen()) return;
    var home = document.getElementById('home');
    if (!home || !home.classList.contains('active')) return;
    if (location.hash) return;
    if (/[?&]p=/.test(location.search)) return;
    shown = true;
    build();
  }

  function watchLeave() {
    setInterval(function () {
      var el = document.getElementById('expoPromo');
      if (!el || !el.open) return;
      var home = document.getElementById('home');
      if (home && home.classList.contains('active')) return;
      try { el.close(); } catch (e) {}
      mark();
    }, 700);
  }

  window.addEventListener('load', function () { setTimeout(maybeShow, 1200); watchLeave(); });
  document.addEventListener('click', function () { setTimeout(maybeShow, 600); }, true);
})();
