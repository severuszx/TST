/* 设置页：外观、字体、显示、字体源检测、本机数据、快捷键。偏好读写走 /font-state.js 暴露的 window.TST_pref */
(function () {
  if (document.getElementById('settings')) return;
  var P = window.TST_pref;
  var FONTS = window.TST_FONTS || [];
  if (!P || !FONTS.length) return;

  var main = document.querySelector('main');
  if (!main) return;

  var CSS = ''
    + '#settings .st-card{margin-bottom:14px;}'
    + '#settings .st-card h3{margin:0 0 4px;font-size:15px;}'
    + '#settings .st-note{margin:0 0 12px;font-size:12.5px;line-height:1.75;color:var(--text-secondary,#6b7280);}'
    + '#settings .st-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 0;border-top:1px solid var(--border,#e6ebf2);}'
    + '#settings .st-row:first-of-type{border-top:0;}'
    + '#settings .st-row .k{min-width:96px;font-size:13px;color:var(--text-secondary,#6b7280);}'
    + '#settings .st-seg{display:inline-flex;border:1px solid var(--border,#dde3ea);border-radius:9px;overflow:hidden;}'
    + '#settings .st-seg button{border:0;background:transparent;padding:7px 13px;font-size:13px;cursor:pointer;color:var(--text,#1f2937);font-family:inherit;}'
    + '#settings .st-seg button+button{border-left:1px solid var(--border,#dde3ea);}'
    + '#settings .st-seg button.on{background:var(--accent,#3b82f6);color:#fff;}'
    + '#settings .st-font-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(184px,1fr));gap:10px;}'
    + '#settings .st-font{border:1px solid var(--border,#dde3ea);background:var(--card,#fff);border-radius:10px;padding:10px 12px 11px;text-align:left;cursor:pointer;font-family:inherit;color:var(--text,#1f2937);transition:border-color .14s ease,box-shadow .14s ease;}'
    + '#settings .st-font:hover{border-color:var(--accent,#3b82f6);}'
    + '#settings .st-font.on{border-color:var(--accent,#3b82f6);box-shadow:inset 0 0 0 1px var(--accent,#3b82f6);}'
    + '#settings .st-font .n{display:block;font-size:12px;color:var(--text-secondary,#6b7280);margin-bottom:6px;}'
    + '#settings .st-font .n b{font-weight:600;color:var(--text,#1f2937);}'
    + '#settings .st-font .s{display:block;font-size:18px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
    + '#settings .st-font.dead{opacity:.5;}'
    + '#settings .st-state{margin:12px 0 0;font-size:12.5px;line-height:1.75;color:var(--text-secondary,#6b7280);min-height:20px;}'
    + '#settings .st-state.bad{color:#b45309;}'
    + '#settings .st-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'
    + '#settings .st-kv{font-size:12.5px;line-height:1.9;color:var(--text-secondary,#6b7280);}'
    + '#settings .st-kb{display:inline-block;min-width:26px;padding:1px 7px;margin-right:8px;border:1px solid var(--border,#dde3ea);border-radius:6px;background:var(--hover,#f4f7fb);font-size:12px;text-align:center;color:var(--text,#1f2937);}'
    + '#stModal{position:fixed;inset:0;z-index:10080;display:none;align-items:center;justify-content:center;background:rgba(12,18,30,.5);}'
    + '#stModal.open{display:flex;}'
    + '#stModal .box{width:min(420px,92vw);background:var(--card,#fff);border:1px solid var(--border,#dde3ea);border-radius:12px;padding:18px 20px;box-shadow:0 24px 70px rgba(10,20,40,.28);}'
    + '#stModal h4{margin:0 0 10px;font-size:15px;}'
    + '#stModal p{margin:0 0 16px;font-size:13px;line-height:1.8;color:var(--text-secondary,#6b7280);}'
    + '#stModal .acts{display:flex;justify-content:flex-end;gap:10px;}';

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var sec = document.createElement('section');
  sec.id = 'settings';
  sec.className = 'page';
  sec.innerHTML = ''
    + '<div class="container">'
    + '  <div class="section-title">设置</div>'

    + '  <div class="card st-card">'
    + '    <h3>外观</h3>'
    + '    <p class="st-note">主题、缩放与开关均保存在本机，下次打开直接生效。</p>'
    + '    <div class="st-row"><span class="k">主题</span>'
    + '      <span class="st-seg" id="stTheme"><button type="button" data-v="light">浅色</button><button type="button" data-v="dark">深色</button><button type="button" data-v="glass">液态玻璃</button></span>'
    + '    </div>'
    + '    <div class="st-row"><span class="k">界面缩放</span>'
    + '      <span class="st-seg" id="stZoom"><button type="button" data-v="100">100%</button><button type="button" data-v="110">110%</button><button type="button" data-v="125">125%</button></span>'
    + '    </div>'
    + '    <div class="st-row"><span class="k">动效</span>'
    + '      <span class="st-seg" id="stMotion"><button type="button" data-v="full">标准</button><button type="button" data-v="reduce">减少</button></span>'
    + '    </div>'
    + '    <div class="st-row"><span class="k">顶部公告条</span>'
    + '      <span class="st-seg" id="stBar"><button type="button" data-v="on">显示</button><button type="button" data-v="off">隐藏</button></span>'
    + '    </div>'
    + '  </div>'

    + '  <div class="card st-card">'
    + '    <h3>界面字体</h3>'
    + '    <p class="st-note">字体文件按需下载，瓦片内为实际字形。标注「本机」的项目调用系统字体，不产生下载。</p>'
    + '    <div class="st-font-grid" id="stFontGrid"></div>'
    + '    <p class="st-state" id="stFontState" role="status" aria-live="polite"></p>'
    + '    <div class="st-actions"><button class="btn" id="stFontReset" type="button">恢复默认字体</button></div>'
    + '  </div>'

    + '  <div class="card st-card">'
    + '    <h3>字体来源</h3>'
    + '    <p class="st-note">字体样式表优先由本站边缘节点代取，代取失败时回退到字体 CDN 直连。检测结果表示当前网络能否取到样式表。</p>'
    + '    <p class="st-kv" id="stSrcNow">—</p>'
    + '    <div class="st-actions"><button class="btn" id="stSrcCheck" type="button">检测同源代理</button></div>'
    + '    <p class="st-state" id="stSrcState"></p>'
    + '  </div>'

    + '  <div class="card st-card">'
    + '    <h3>本机数据</h3>'
    + '    <p class="st-kv" id="stDataList">—</p>'
    + '    <div class="st-actions"><button class="btn" id="stDataClear" type="button">清除本机数据</button></div>'
    + '  </div>'

    + '  <div class="card st-card">'
    + '    <h3>快捷键</h3>'
    + '    <p class="st-kv"><span class="st-kb">/</span>聚焦站内搜索</p>'
    + '    <p class="st-kv"><span class="st-kb">Esc</span>关闭展开菜单与浮层；位于设置页时返回首页</p>'
    + '  </div>'
    + '</div>';

  var modal = document.createElement('div');
  modal.id = 'stModal';
  modal.innerHTML = '<div class="box"><h4>清除本机数据</h4><p>将删除本机保存的登录凭证、主题、字体与显示偏好。清除后需重新登录，偏好恢复默认值。该操作不可撤销。</p><div class="acts"><button class="btn" type="button" id="stModalNo">取消</button><button class="btn btn-primary" type="button" id="stModalYes">确认清除</button></div></div>';
  document.body.appendChild(modal);

  main.appendChild(sec);

  var grid = document.getElementById('stFontGrid');
  var state = document.getElementById('stFontState');
  var resetBtn = document.getElementById('stFontReset');

  var tiles = {};

  function tile(id, name, tag, fam, fb) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'st-font';
    b.setAttribute('data-font-id', id);
    var n = document.createElement('span');
    n.className = 'n';
    n.innerHTML = '<b>' + name + '</b>' + (tag ? ' · ' + tag : '');
    var s = document.createElement('span');
    s.className = 's';
    s.textContent = '潮汐 Aa 0123 浪';
    if (fam) s.style.fontFamily = fam + ',' + fb;
    b.appendChild(n);
    b.appendChild(s);
    b.addEventListener('click', function () { pick(id); });
    grid.appendChild(b);
    tiles[id] = b;
  }

  tile('default', '系统默认', '跟随设备', '', '');
  FONTS.forEach(function (f) { tile(f.id, f.name, f.tag, f.fam, f.fb); });

  function paintFonts() {
    var cur = P.font();
    for (var k in tiles) tiles[k].classList.toggle('on', k === cur);
    resetBtn.style.display = cur === 'default' ? 'none' : 'inline-block';
  }

  function nameOf(id) {
    if (id === 'default') return '系统默认';
    var f = window.TST_fontFind(id);
    return f ? f.name : id;
  }

  function say(text, bad) {
    state.textContent = text;
    state.classList.toggle('bad', !!bad);
  }

  function viaText() {
    var link = document.querySelector('link[data-tstfont]');
    var via = link ? link.getAttribute('data-via') : '';
    if (via === 'proxy') return '同源代理';
    if (via === 'direct') return '直连字体 CDN';
    if (via === 'local') return '本机字体';
    if (via === 'cache') return '已缓存';
    return '未记录';
  }

  function idle() {
    var cur = P.font();
    var now = document.getElementById('stSrcNow');
    if (cur === 'default') {
      say('当前字体：系统默认。', false);
      if (now) now.textContent = '当前字体：系统默认，不加载外部字体文件。';
      return;
    }
    say('当前字体：' + nameOf(cur) + '（来源：' + viaText() + '）', false);
    if (now) now.textContent = '当前字体：' + nameOf(cur) + '，来源：' + viaText() + '。';
  }

  function verify(id) {
    var f = window.TST_fontFind(id);
    if (!f || !f.css) { idle(); return; }
    var fam = f.fam.replace(/"/g, '');
    var done = false;
    var finish = function (ok) {
      if (done) return;
      done = true;
      if (ok) { if (tiles[id]) tiles[id].classList.remove('dead'); idle(); return; }
      if (tiles[id]) tiles[id].classList.add('dead');
      say('「' + f.name + '」的字体文件未取到，页面正在使用后备字体。可重新选择以重试；若持续失败，说明本地网络无法访问字体源。', true);
    };
    var timer = setTimeout(function () { finish(false); }, 12000);
    try {
      Promise.resolve(document.fonts.load('16px "' + fam + '"', '潮汐 Aa 0123 浪')).then(function (faces) {
        clearTimeout(timer);
        finish(!!(faces && faces.length));
      }, function () { clearTimeout(timer); finish(false); });
    } catch (e) { clearTimeout(timer); finish(true); }
  }

  function pick(id) {
    P.setFont(id);
    paintFonts();
    if (id === 'default') { idle(); return; }
    say('正在加载「' + nameOf(id) + '」。中文字体首次下载约需数秒。', false);
    setTimeout(function () { verify(id); }, 120);
  }

  resetBtn.addEventListener('click', function () { pick('default'); });

  /* 进入设置页后逐个挂载样式表，字形由浏览器按需取用 */
  var previewStarted = false;
  function startPreview() {
    if (previewStarted) return;
    previewStarted = true;
    var i = 0;
    (function step() {
      if (i >= FONTS.length) return;
      var f = FONTS[i++];
      if (!f.css) { step(); return; }
      if (document.querySelector('link[data-tstfont="' + f.id + '"],link[data-tstpreview="' + f.id + '"]')) { setTimeout(step, 40); return; }
      var list = window.TST_fontSources(f), idx = 0;
      function next() {
        if (idx >= list.length) { if (tiles[f.id]) tiles[f.id].classList.add('dead'); setTimeout(step, 40); return; }
        var href = list[idx++];
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = href;
        l.setAttribute('data-tstpreview', f.id);
        l.onload = function () { if (tiles[f.id]) tiles[f.id].classList.remove('dead'); setTimeout(step, 40); };
        l.onerror = function () { if (l.parentNode) l.parentNode.removeChild(l); next(); };
        document.head.appendChild(l);
      }
      next();
    })();
  }

  function seg(el, get, set) {
    if (!el) return;
    var bs = el.querySelectorAll('button');
    function paint() {
      var v = String(get());
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-v') === v);
    }
    for (var i = 0; i < bs.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { set(b.getAttribute('data-v')); paint(); });
      })(bs[i]);
    }
    paint();
  }

  seg(document.getElementById('stTheme'), function () { return P.theme(); }, function (v) { P.setTheme(v); });
  seg(document.getElementById('stZoom'), function () { return P.zoom(); }, function (v) { P.setZoom(v); });
  seg(document.getElementById('stMotion'), function () { return P.motion(); }, function (v) { P.setMotion(v); });
  seg(document.getElementById('stBar'), function () { return P.bar(); }, function (v) { P.setBar(v); });

  var srcState = document.getElementById('stSrcState');
  var srcBtn = document.getElementById('stSrcCheck');
  srcBtn.addEventListener('click', function () {
    var f = window.TST_fontFind('sans');
    var url = '/fontp?u=' + encodeURIComponent(f.css);
    srcState.classList.remove('bad');
    srcState.textContent = '正在检测。';
    srcBtn.disabled = true;
    var t0 = Date.now();
    fetch(url, { cache: 'no-store' })
      .then(function (r) {
        var ms = Date.now() - t0;
        srcBtn.disabled = false;
        if (r.ok) { srcState.textContent = '同源代理可用，HTTP ' + r.status + '，耗时 ' + ms + ' ms。'; return; }
        srcState.classList.add('bad');
        srcState.textContent = '同源代理返回 HTTP ' + r.status + '，字体改由字体 CDN 直连提供。';
      })
      .catch(function () {
        srcBtn.disabled = false;
        srcState.classList.add('bad');
        srcState.textContent = '同源代理不可达，字体改由字体 CDN 直连提供。';
      });
  });

  function keys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^tst[-_]/i.test(k)) out.push(k);
      }
    } catch (e) {}
    return out.sort();
  }
  function paintData() {
    var ks = keys();
    var el = document.getElementById('stDataList');
    el.textContent = ks.length ? ('已保存 ' + ks.length + ' 项：' + ks.join('、')) : '本机未保存条目。';
  }

  document.getElementById('stDataClear').addEventListener('click', function () { modal.classList.add('open'); });
  document.getElementById('stModalNo').addEventListener('click', function () { modal.classList.remove('open'); });
  document.getElementById('stModalYes').addEventListener('click', function () {
    var ks = keys();
    for (var i = 0; i < ks.length; i++) { try { localStorage.removeItem(ks[i]); } catch (e) {} }
    location.reload();
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });

  function show(on) {
    if (on) {
      var act = document.querySelectorAll('.page.active');
      for (var i = 0; i < act.length; i++) if (act[i] !== sec) act[i].classList.remove('active');
    }
    sec.classList.toggle('active', on);
    if (on) {
      document.title = '设置 - The Slow Tide';
      startPreview();
      paintFonts();
      paintData();
      idle();
    }
  }

  function sync() {
    show((location.hash || '').replace('#', '') === 'settings');
  }

  window.addEventListener('hashchange', sync);

  if (typeof window.switchPage === 'function' && !window.__stHooked) {
    var origSwitch = window.switchPage;
    window.__stHooked = 1;
    window.switchPage = function (pid) {
      var r = origSwitch.apply(this, arguments);
      show(pid === 'settings');
      return r;
    };
  }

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

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var si = document.getElementById('globalSearchInput');
      if (si) { e.preventDefault(); si.focus(); if (si.select) si.select(); }
      return;
    }
    if (e.key === 'Escape') {
      if (modal.classList.contains('open')) { modal.classList.remove('open'); return; }
      if (typeof window.closeMore === 'function') { try { window.closeMore(); } catch (x) {} }
      var drawer = document.getElementById('tstDrawer');
      if (drawer) drawer.classList.remove('open');
      if (sec.classList.contains('active') && typeof window.switchPage === 'function') {
        try { window.switchPage('home'); } catch (x) { show(false); }
      }
    }
  });

  sync();

  var quick = document.querySelector('#profile .pf-actions');
  if (quick && !document.getElementById('stQuick')) {
    var q = document.createElement('button');
    q.id = 'stQuick';
    q.className = 'btn';
    q.type = 'button';
    q.textContent = '界面设置';
    q.addEventListener('click', function () {
      if (typeof window.switchPage === 'function') { try { window.switchPage('settings'); show(true); return; } catch (e) {} }
      location.hash = 'settings';
    });
    quick.appendChild(q);
  }
})();
