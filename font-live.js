/* 设置页：界面字体切换。字体表来自 /font-state.js */
(function () {
  if (document.getElementById('settings')) return;
  var FONTS = window.TST_FONTS || [];
  if (!FONTS.length) return;

  var KEY = 'tst-font';
  var main = document.querySelector('main');
  if (!main) return;

  var CUR = 'default';
  try { CUR = localStorage.getItem(KEY) || 'default'; } catch (e) {}

  var CSS = ''
    + '#settings .st-font-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-top:12px;}'
    + '#settings .st-font{border:1px solid var(--border,#dde3ea);background:var(--card,#fff);border-radius:10px;padding:11px 13px 12px;text-align:left;cursor:pointer;font-family:inherit;color:var(--text,#1f2937);transition:border-color .14s ease,box-shadow .14s ease;}'
    + '#settings .st-font:hover{border-color:var(--accent,#3b82f6);}'
    + '#settings .st-font.on{border-color:var(--accent,#3b82f6);box-shadow:inset 0 0 0 1px var(--accent,#3b82f6);}'
    + '#settings .st-font .n{display:block;font-size:12px;color:var(--text-secondary,#6b7280);margin-bottom:7px;letter-spacing:.3px;}'
    + '#settings .st-font .s{display:block;font-size:19px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
    + '#settings .st-font.dead{opacity:.55;}'
    + '#settings .st-font.dead .n::after{content:" · 没加载出来";color:#b45309;}'
    + '#settings .st-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}'
    + '#settings .st-top h3{margin:0;}'
    + '#settings .st-state{margin:12px 0 0;font-size:12.5px;line-height:1.7;color:var(--text-secondary,#6b7280);min-height:20px;}'
    + '#settings .st-state.bad{color:#b45309;}'
    + '#settings .st-reset{display:none;font-size:12.5px;padding:6px 12px;}'
    + '#settings .st-reset.show{display:inline-block;}';

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var sec = document.createElement('section');
  sec.id = 'settings';
  sec.className = 'page';
  sec.innerHTML = ''
    + '<div class="container">'
    + '  <div class="section-title">设置</div>'
    + '  <div class="card">'
    + '    <div class="st-top"><h3>界面字体</h3><button class="btn st-reset" id="stFontReset" type="button">恢复默认</button></div>'
    + '    <div class="st-font-grid" id="stFontGrid"></div>'
    + '    <p class="st-state" id="stFontState" role="status" aria-live="polite"></p>'
    + '  </div>'
    + '</div>';
  main.appendChild(sec);

  var grid = document.getElementById('stFontGrid');
  var state = document.getElementById('stFontState');
  var resetBtn = document.getElementById('stFontReset');

  var tiles = {};
  var loaded = {};

  function tile(id, name, fam, fb) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'st-font';
    b.setAttribute('data-font-id', id);
    b.setAttribute('aria-pressed', 'false');
    var l1 = document.createElement('span');
    l1.className = 'n';
    l1.textContent = name;
    var l2 = document.createElement('span');
    l2.className = 's';
    l2.textContent = '潮汐 The Slow Tide 0123';
    if (fam) l2.style.fontFamily = fam + ',' + fb;
    b.appendChild(l1);
    b.appendChild(l2);
    b.addEventListener('click', function () { pick(id); });
    grid.appendChild(b);
    tiles[id] = b;
  }

  tile('default', '系统默认', '', '');

  function paint() {
    for (var k in tiles) {
      var on = k === CUR;
      tiles[k].classList.toggle('on', on);
      tiles[k].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    resetBtn.classList.toggle('show', CUR !== 'default');
  }

  function nameOf(id) {
    if (id === 'default') return '系统默认';
    var f = window.TST_fontFind ? window.TST_fontFind(id) : null;
    return f ? f.name : id;
  }

  function say(text, bad) {
    state.textContent = text;
    state.classList.toggle('bad', !!bad);
  }

  function idle() {
    say(CUR === 'default' ? '当前字体：系统默认' : '当前字体：' + nameOf(CUR), false);
  }

  function settle(id, ok) {
    var t = tiles[id];
    if (t) t.classList.toggle('dead', !ok);
    if (!ok) {
      say('「' + nameOf(id) + '」没加载出来，现在显示的是后备字体。检查网络后重新选一次。', true);
      return;
    }
    if (id === CUR) idle();
  }

  function promote(id) {
    var l = document.querySelector('link[data-tstpreview="' + id + '"]');
    if (l) {
      l.removeAttribute('data-tstpreview');
      l.setAttribute('data-tstfont', id);
    }
  }

  function pick(id) {
    if (id === CUR && loaded[id]) { idle(); return; }
    CUR = id;
    paint();
    var f = (id === 'default') ? null : (window.TST_fontFind ? window.TST_fontFind(id) : null);
    if (!f) {
      if (window.TST_setFont) window.TST_setFont('default');
      idle();
      return;
    }
    say('正在加载「' + f.name + '」…');
    promote(id);
    if (window.TST_setFont) window.TST_setFont(id);
    if (!f.css) { loaded[id] = true; idle(); return; }

    var fam = f.fam.replace(/"/g, '');
    var done = false;
    var finish = function (ok) {
      if (done) return;
      done = true;
      loaded[id] = ok;
      settle(id, ok);
    };
    var timer = setTimeout(function () { finish(false); }, 9000);
    try {
      Promise.resolve(document.fonts.load('16px "' + fam + '"', '潮汐 The Slow Tide 0123')).then(function (faces) {
        clearTimeout(timer);
        finish(!!(faces && faces.length));
      }, function () {
        clearTimeout(timer);
        finish(false);
      });
    } catch (e) {
      clearTimeout(timer);
      finish(true);
    }
  }

  resetBtn.addEventListener('click', function () { pick('default'); });

  function loadPreview(f, cb) {
    if (!f.css) { cb(true); return; }
    if (document.querySelector('link[data-tstpreview="' + f.id + '"],link[data-tstfont="' + f.id + '"]')) { cb(true); return; }
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = f.css;
    l.setAttribute('data-tstpreview', f.id);
    l.onerror = function () { cb(false); };
    l.onload = function () {
      var fam = f.fam.replace(/"/g, '');
      try {
        Promise.resolve(document.fonts.load('16px "' + fam + '"', '潮汐')).then(function (x) { cb(!!(x && x.length)); }, function () { cb(false); });
      } catch (e) { cb(false); }
    };
    document.head.appendChild(l);
  }

  var previewStarted = false;
  function startPreview() {
    if (previewStarted) return;
    previewStarted = true;
    var i = 0;
    (function step() {
      if (i >= FONTS.length) return;
      var f = FONTS[i++];
      loadPreview(f, function (ok) { settle(f.id, ok); setTimeout(step, 60); });
    })();
  }

  FONTS.forEach(function (f) { tile(f.id, f.name, f.fam, f.fb); });
  paint();
  idle();

  function show(on) {
    if (on) {
      var act = document.querySelectorAll('.page.active');
      for (var i = 0; i < act.length; i++) if (act[i] !== sec) act[i].classList.remove('active');
    }
    sec.classList.toggle('active', on);
    if (on) {
      document.title = '设置 - The Slow Tide';
      startPreview();
      paint();
      idle();
    }
  }

  function sync() {
    var h = (location.hash || '').replace('#', '');
    show(h === 'settings');
  }

  window.addEventListener('hashchange', sync);

  /* switchPage 的 pages 是启动时抓的静态列表，不含本页，所以包一层补上显隐与标题 */
  if (typeof window.switchPage === 'function' && !window.__stHooked) {
    var origSwitch = window.switchPage;
    window.__stHooked = 1;
    window.switchPage = function (pid) {
      var r = origSwitch.apply(this, arguments);
      show(pid === 'settings');
      return r;
    };
  }

  /* 兜底：任何一次切页后若设置页仍挂着 active，而别页已接管，就撤掉自己 */
  var mo = new MutationObserver(function () {
    if (!sec.classList.contains('active')) return;
    var others = document.querySelectorAll('.page.active');
    for (var i = 0; i < others.length; i++) {
      if (others[i] !== sec) { show(false); return; }
    }
  });
  mo.observe(main, { attributes: true, subtree: true, attributeFilter: ['class'] });

  var mm = document.getElementById('moreMenu');
  if (mm && !mm.querySelector('[data-nav="settings"]')) {
    var nb = document.createElement('button');
    nb.className = 'nav-link';
    nb.type = 'button';
    nb.setAttribute('data-nav', 'settings');
    nb.textContent = '设置';
    mm.appendChild(nb);
  }

  /* 抽屉里的「设置」由站点在 DOMContentLoaded 时扫描 #moreMenu 自动生成 */

  sync();

  /* 从「我的」页也能进设置 */
  var quick = document.querySelector('#profile .pf-actions');
  if (quick && !document.getElementById('stQuick')) {
    var q = document.createElement('button');
    q.id = 'stQuick';
    q.className = 'btn';
    q.type = 'button';
    q.textContent = '界面设置';
    q.addEventListener('click', function () {
      if (window.switchPage) { try { window.switchPage('settings'); show(true); return; } catch (e) {} }
      location.hash = 'settings';
    });
    quick.appendChild(q);
  }
})();
