/* 其他服务器栏目：插入到页面容器内（紧接赛事活动页），同时提供导航与站内搜索条目 */
(function () {
  'use strict';
  var TITLE = '其他服务器 - The Slow Tide';
  var REALMS = 'https://mc.163.com/open/mc_realms/?realms=2702388110E';
  var CODE = '39739017';
  var EXPIRE = '2027-01-20';
  var IDX = '其他服务器 亡者世界 整合包山头 Realms 邀请链接 生存租赁服 服号 39739017 网易版 运营方 到期时间 独立服务器 第三方服务器';

  function toast(t) {
    if (typeof window.showToast === 'function') { window.showToast(t); return; }
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:52px;transform:translateX(-50%);background:rgba(24,37,34,.92);color:#fff;font-size:13px;padding:9px 16px;border-radius:8px;z-index:100000;max-width:80vw;line-height:1.6;';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }

  function copy(text, okTip) {
    function done() { toast(okTip); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) { toast('复制失败，请手动选中链接复制'); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
        return;
      }
    } catch (e) {}
    fallback();
  }

  function daysLeft() {
    var now = new Date();
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var parts = EXPIRE.split('-');
    var end = Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return Math.round((end - today) / 86400000);
  }
  function expireText() {
    var d = daysLeft();
    if (d > 0) return EXPIRE + '（剩余 ' + d + ' 天）';
    if (d === 0) return EXPIRE + '（今日到期）';
    return '已于 ' + EXPIRE + ' 到期，是否续期以运营方公告为准';
  }

  function build() {
    var sec = document.getElementById('servers');
    if (sec) return;
    sec = document.createElement('section');
    sec.id = 'servers';
    sec.className = 'page';
    sec.innerHTML = ''
      + '<style>#servers a.btn,#servers button.btn{text-decoration:none;}#servers .x-facts div b{white-space:nowrap;}#servers .sv-note{font-size:13px;color:var(--text-secondary);margin:10px 0 0;line-height:1.8}</style>'
      + '<div class="container">'
      + '<div class="section-title">其他服务器</div>'
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:14px;line-height:1.9;color:var(--text-secondary);">本栏目收录 The Slow Tide 之外的服务器入口。本站只做入口与信息展示，不参与这些服务器的运营、规则制定、账号处理与封禁申诉。每张卡片单独标注运营方、开放期限与进入方式，标注为“服务器官方”的条目由该服务器运营方自行管理；后续收录的第三方服务器同样在卡片中单独标明运营方。</p>'
      + '<p class="sv-note">Realms 邀请链接用于游戏内加入：复制链接后，在网易版《我的世界》「好友」→「加入 Realms」中粘贴进入。</p></div>'
      + '<div class="card-grid">'
      + '<div class="card"><h3>亡者世界 · 整合包山头</h3>'
      + '<div class="content">网易版整合包山头，承载整合包玩法与联机进度。</div>'
      + '<div class="x-facts" style="margin-top:12px;">'
      + '<div><b>版本</b><span>网易版《我的世界》</span></div>'
      + '<div><b>运营方</b><span>亡者世界服务器官方</span></div>'
      + '<div><b>到期时间</b><span id="svExpire">' + expireText() + '</span></div>'
      + '<div><b>进入方式</b><span>复制 Realms 邀请链接，在游戏内加入</span></div></div>'
      + '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">'
      + '<button class="btn btn-primary" type="button" id="copyRealms">复制 Realms 链接</button>'
      + '<a class="btn" href="' + REALMS + '" target="_blank" rel="noopener">查看链接原文</a></div></div>'
      + '<div class="card"><h3>亡者世界 · 生存租赁服</h3>'
      + '<div class="content">网易版生存租赁服，服号 ' + CODE + '。</div>'
      + '<div class="x-facts" style="margin-top:12px;">'
      + '<div><b>版本</b><span>网易版《我的世界》</span></div>'
      + '<div><b>运营方</b><span>亡者世界服务器官方</span></div>'
      + '<div><b>到期时间</b><span>永久续费，长期开放</span></div>'
      + '<div><b>进入方式</b><span>游戏内搜索服号 ' + CODE + '</span></div></div>'
      + '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">'
      + '<button class="btn btn-primary" type="button" id="copyRealmCode">复制服号</button></div></div>'
      + '</div>'
      + '<p class="sv-note">以上条目的服务器与规则由对应运营方管理，本站不接受其账号、封禁与纠纷处理请求。</p>'
      + '</div>';
    var anchor = document.getElementById('event') || document.querySelector('.page');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else document.body.appendChild(sec);
    var cp = sec.querySelector('#copyRealmCode');
    if (cp) cp.addEventListener('click', function () { copy(CODE, '服号已复制'); });
    var cr = sec.querySelector('#copyRealms');
    if (cr) cr.addEventListener('click', function () { copy(REALMS, 'Realms 链接已复制，进游戏粘贴'); });
    var ex = sec.querySelector('#svExpire');
    if (ex) ex.textContent = expireText();
  }

  function navBtn(cls) {
    var b = document.createElement('button');
    b.className = cls;
    b.type = 'button';
    b.setAttribute('data-nav', 'servers');
    b.textContent = '其他服务器';
    b.addEventListener('click', function () {
      var d = document.getElementById('tstDrawer');
      if (d) d.classList.remove('open');
      var md = document.getElementById('mobileDrawer');
      if (md) md.classList.remove('open');
      if (typeof window.switchPage === 'function') window.switchPage('servers');
    });
    return b;
  }

  function nav() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="servers"]')) {
      var anchor = mm.querySelector('[data-nav="event"]');
      var b = navBtn('nav-link');
      if (anchor && anchor.parentNode === mm) mm.insertBefore(b, anchor.nextSibling);
      else mm.appendChild(b);
    }
    var dr = document.querySelector('#tstDrawer .list');
    if (dr && !dr.querySelector('[data-nav="servers"]')) dr.appendChild(navBtn(''));
    var md = document.querySelector('#mobileDrawer .drawer-list');
    if (md && !md.querySelector('[data-nav="servers"]')) md.appendChild(navBtn('nav-link'));
    var mn = document.getElementById('mainNav');
    if (mn && !mn.querySelector('[data-nav="servers"]')) {
      var ev = mn.querySelector('[data-nav="event"]');
      var b2 = navBtn('nav-link');
      if (ev && ev.parentNode === mn) mn.insertBefore(b2, ev.nextSibling);
    }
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
          var ex = document.getElementById('svExpire');
          if (ex) ex.textContent = expireText();
        } else {
          sec.classList.remove('active');
        }
      }
      document.querySelectorAll('[data-nav="servers"]').forEach(function (nb) {
        nb.classList.toggle('active', pid === 'servers');
      });
      return r;
    };
  }

  function search() {
    if (window.__serversSearchHooked) return;
    var orig = window.searchUnits;
    if (typeof orig !== 'function') return;
    window.__serversSearchHooked = true;
    window.searchUnits = function () {
      var units = orig.apply(this, arguments) || [];
      units.push({ page: 'servers', text: IDX, kind: '其他服务器' });
      return units;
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
    try { build(); nav(); wrap(); search(); deepLink(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { boot(); nav(); });
  document.addEventListener('click', function () { setTimeout(nav, 400); }, true);
})();