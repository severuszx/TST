/* 其他服务器栏目：插入到页面容器内（紧接赛事活动页），不追加到 body 末尾 */
(function () {
  'use strict';
  var TITLE = '其他服务器 - The Slow Tide';
  var REALMS = 'https://mc.163.com/open/mc_realms/?realms=2702388110E';
  var CODE = '39739017';

  function toast(t) {
    if (typeof window.showToast === 'function') { window.showToast(t); return; }
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:52px;transform:translateX(-50%);background:rgba(24,37,34,.92);color:#fff;font-size:13px;padding:9px 16px;border-radius:8px;z-index:100000;';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2200);
  }

  function build() {
    if (document.getElementById('servers')) return;
    var sec = document.createElement('section');
    sec.id = 'servers';
    sec.className = 'page';
    sec.innerHTML = ''
      + '<style>#servers a.btn{text-decoration:none;}#servers .x-facts div b{white-space:nowrap;}</style>'
      + '<div class="container">'
      + '<div class="section-title">其他服务器</div>'
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:14px;line-height:1.9;color:var(--text-secondary);">下列服务器与 The Slow Tide 相互独立，运营方为服务器官方。本站仅提供入口，不参与其运营、规则制定与账号处理，相关事务请向对应服务器官方咨询。</p></div>'
      + '<div class="card-grid">'
      + '<div class="card"><h3>亡者世界 · 整合包山头</h3>'
      + '<div class="content">网易版整合包山头，承载整合包玩法与联机进度。</div>'
      + '<div class="x-facts" style="margin-top:12px;">'
      + '<div><b>版本</b><span>网易版《我的世界》</span></div>'
      + '<div><b>运营方</b><span>服务器官方</span></div>'
      + '<div><b>到期时间</b><span>2027-01-20（自 2026-12-20 起 1 个月）</span></div>'
      + '<div><b>进入方式</b><span>网易版 Realms 邀请链接</span></div></div>'
      + '<div style="margin-top:14px;"><a class="btn btn-primary" href="' + REALMS + '" target="_blank" rel="noopener">打开 Realms 入口</a></div></div>'
      + '<div class="card"><h3>亡者世界 · 生存租赁服</h3>'
      + '<div class="content">网易版生存租赁服，服号 ' + CODE + '。</div>'
      + '<div class="x-facts" style="margin-top:12px;">'
      + '<div><b>版本</b><span>网易版《我的世界》</span></div>'
      + '<div><b>运营方</b><span>服务器官方</span></div>'
      + '<div><b>到期时间</b><span>永久续费，长期开放</span></div>'
      + '<div><b>进入方式</b><span>游戏内搜索服号 ' + CODE + '</span></div></div>'
      + '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">'
      + '<button class="btn btn-primary" type="button" id="copyRealmCode">复制服号</button>'
      + '<a class="btn" href="' + REALMS + '" target="_blank" rel="noopener">打开 Realms 入口</a></div></div>'
      + '</div></div>';
    var anchor = document.getElementById('event') || document.querySelector('.page');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else document.body.appendChild(sec);
    var cp = sec.querySelector('#copyRealmCode');
    if (cp) cp.addEventListener('click', function () {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(CODE);
        else {
          var ta = document.createElement('textarea');
          ta.value = CODE;
          ta.style.cssText = 'position:fixed;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        toast('服号已复制');
      } catch (e) { toast('复制失败，请手动选中服号'); }
    });
  }

  function nav() {
    var mm = document.getElementById('moreMenu');
    if (!mm || document.getElementById('navServers')) return;
    var b = document.createElement('button');
    b.className = 'nav-link';
    b.type = 'button';
    b.id = 'navServers';
    b.setAttribute('data-nav', 'servers');
    b.textContent = '其他服务器';
    var anchor = mm.querySelector('[data-nav="panel"]');
    if (anchor && anchor.parentNode === mm && anchor.nextSibling) mm.insertBefore(b, anchor.nextSibling);
    else mm.appendChild(b);
  }

  function wrap() {
    if (window.__serversWrapped) return;
    var orig = window.switchPage;
    if (typeof orig !== 'function') return;
    window.__serversWrapped = true;
    window.switchPage = function (pid) {
      var r = orig.apply(this, arguments);
      var sec = document.getElementById('servers');
      if (sec) {
        if (pid === 'servers') {
          sec.classList.add('active');
          document.title = TITLE;
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          sec.classList.remove('active');
        }
      }
      var nb = document.getElementById('navServers');
      if (nb) nb.classList.toggle('active', pid === 'servers');
      return r;
    };
  }

  function deepLink() {
    var h = (location.hash || '').replace(/^#/, '');
    var q = '';
    try { q = new URLSearchParams(location.search).get('p') || ''; } catch (e) {}
    if (h === 'servers' || q === 'servers') {
      if (typeof window.switchPage === 'function') window.switchPage('servers');
    }
  }

  function boot() {
    try {
      build();
      nav();
      wrap();
      deepLink();
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { boot(); wrap(); });
})();
