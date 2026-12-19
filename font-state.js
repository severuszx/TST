/* 界面偏好在 <head> 内同步落地：字体、主题、缩放、动效、公告条。设置页通过 window.TST_pref 修改。 */
(function () {
  var K_FONT = 'tst-font', K_THEME = 'tst-theme', K_ZOOM = 'tst-zoom', K_MOTION = 'tst-motion', K_BAR = 'tst-bar';
  var PROXY = '/fontp?u=';

  function ls(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var FONTS = [
    { id: 'sans', name: '思源黑体', tag: '阅读', fam: '"Noto Sans SC"', fb: '"PingFang SC","Microsoft YaHei",system-ui,sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.0.0/index.css' },
    { id: 'serif', name: '思源宋体', tag: '阅读', fam: '"Noto Serif SC"', fb: '"Songti SC",SimSun,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-sc@5.0.0/index.css' },
    { id: 'wenkai', name: '霞鹜文楷', tag: '楷体', fam: '"LXGW WenKai"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/lxgwwenkai-regular.css' },
    { id: 'kuaile', name: '站酷快乐体', tag: '可爱', fam: '"ZCOOL KuaiLe"', fb: '"PingFang SC","Microsoft YaHei",sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-kuaile@5.0.0/index.css' },
    { id: 'smiley', name: '得意黑', tag: '可爱', fam: '"Smiley Sans Oblique"', fb: '"PingFang SC","Microsoft YaHei",sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/cn-fontsource-smiley-sans-oblique-regular@1.0.1/font.css' },
    { id: 'yozai', name: '悠哉字体', tag: '可爱', fam: 'Yozai', fb: '"Kaiti SC",KaiTi,sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/cn-fontsource-yozai@1.0.6/font.css' },
    { id: 'qingke', name: '站酷庆科黄油体', tag: '标题', fam: '"ZCOOL QingKe HuangYou"', fb: '"PingFang SC","Microsoft YaHei",sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-qingke-huangyou@5.0.0/index.css' },
    { id: 'xiaowei', name: '站酷小薇', tag: '标题', fam: '"ZCOOL XiaoWei"', fb: '"Songti SC",SimSun,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-xiaowei@5.0.0/index.css' },
    { id: 'longcang', name: '龙藏体', tag: '手写', fam: '"Long Cang"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/long-cang@5.0.0/index.css' },
    { id: 'mashan', name: '马善政楷书', tag: '手写', fam: '"Ma Shan Zheng"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/ma-shan-zheng@5.0.0/index.css' },
    { id: 'kai', name: '本机楷体', tag: '本机', fam: 'KaiTi,STKaiti,"Kaiti SC"', fb: 'serif', css: '' }
  ];

  window.TST_FONTS = FONTS;

  function find(id) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
    return null;
  }
  window.TST_fontFind = find;
  window.TST_fontSources = function (f) {
    if (!f || !f.css) return [];
    return [PROXY + encodeURIComponent(f.css), f.css];
  };

  var rules = [];
  for (var i = 0; i < FONTS.length; i++) {
    rules.push('html[data-font="' + FONTS[i].id + '"] body{font-family:' + FONTS[i].fam + ',' + FONTS[i].fb + '}');
  }
  rules.push('html[data-motion="reduce"] *,html[data-motion="reduce"] *::before,html[data-motion="reduce"] *::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;}');
  rules.push('html[data-bar="off"] .notice-ticker{display:none!important;}');
  var st = document.createElement('style');
  st.id = 'tstPrefCss';
  st.textContent = rules.join('\n');
  (document.head || document.documentElement).appendChild(st);

  var zs = document.createElement('style');
  zs.id = 'tstZoomCss';
  (document.head || document.documentElement).appendChild(zs);

  function applyZoom(v) {
    var n = parseFloat(v) || 100;
    zs.textContent = (n === 100) ? '' : 'body{zoom:' + (n / 100) + ';}';
  }

  function systemDark() {
    try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
  }

  /* 取值：light / dark / auto。液态玻璃在站内呈现异常，统一回落浅色 */
  function resolveTheme(v) {
    if (v === 'auto') return systemDark() ? 'dark' : 'light';
    if (v === 'dark') return 'dark';
    return 'light';
  }

  function applyTheme(mode) {
    var real = resolveTheme(mode);
    document.documentElement.setAttribute('data-theme', real);
    try {
      var c = real === 'dark' ? '#0f172a' : '#f3f5f8';
      var metas = document.querySelectorAll('meta[name="theme-color"]');
      for (var i = 0; i < metas.length; i++) { metas[i].setAttribute('content', c); metas[i].removeAttribute('media'); }
    } catch (e) {}
  }

  /* 字体样式表：同源代理优先，代理不可达时直连字体 CDN */
  var pending = {};
  function dropOther(id, keep) {
    var ls2 = document.querySelectorAll('link[data-tstfont="' + id + '"]');
    for (var i = 0; i < ls2.length; i++) if (ls2[i] !== keep && ls2[i].parentNode) ls2[i].parentNode.removeChild(ls2[i]);
  }

  function attachCss(id, cb) {
    var f = find(id);
    if (!f) { cb(false, ''); return; }
    if (!f.css) { cb(true, 'local'); return; }
    var ok = document.querySelector('link[data-tstfont="' + id + '"]');
    if (ok) { cb(true, ok.getAttribute('data-via') || 'cache'); return; }
    if (pending[id]) { pending[id].push(cb); return; }
    pending[id] = [cb];
    var list = window.TST_fontSources(f), idx = 0;

    function done(res, via) {
      var q = pending[id]; pending[id] = null;
      for (var i = 0; i < q.length; i++) q[i](res, via);
    }
    function next() {
      if (idx >= list.length) { done(false, 'none'); return; }
      var href = list[idx++];
      var via = href.indexOf(PROXY) === 0 ? 'proxy' : 'direct';
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.onload = function () {
        l.setAttribute('data-tstfont', id);
        l.setAttribute('data-via', via);
        dropOther(id, l);
        done(true, via);
      };
      l.onerror = function () {
        if (l.parentNode) l.parentNode.removeChild(l);
        next();
      };
      document.head.appendChild(l);
    }
    next();
  }

  window.TST_pref = {
    get: ls,
    theme: function () {
      var v = ls(K_THEME, 'light');
      return (v === 'dark' || v === 'auto') ? v : 'light';
    },
    setTheme: function (mode) {
      if (mode !== 'dark' && mode !== 'auto') mode = 'light';
      put(K_THEME, mode);
      applyTheme(mode);
    },
    zoom: function () { return ls(K_ZOOM, '100'); },
    setZoom: function (v) { put(K_ZOOM, String(v)); applyZoom(v); },
    motion: function () { return document.documentElement.getAttribute('data-motion') || 'full'; },
    setMotion: function (v) { put(K_MOTION, v); document.documentElement.setAttribute('data-motion', v === 'reduce' ? 'reduce' : 'full'); },
    bar: function () { return document.documentElement.getAttribute('data-bar') || 'on'; },
    setBar: function (v) { put(K_BAR, v); document.documentElement.setAttribute('data-bar', v === 'off' ? 'off' : 'on'); },
    font: function () { return ls(K_FONT, 'default'); },
    setFont: function (id) {
      if (id === 'default') {
        put(K_FONT, 'default');
        document.documentElement.removeAttribute('data-font');
        var ls3 = document.querySelectorAll('link[data-tstfont]');
        for (var i = 0; i < ls3.length; i++) if (ls3[i].parentNode) ls3[i].parentNode.removeChild(ls3[i]);
        return;
      }
      if (!find(id)) return;
      put(K_FONT, id);
      document.documentElement.setAttribute('data-font', id);
      attachCss(id, function () {});
    }
  };

  var stored = ls(K_THEME, 'light');
  if (stored === 'glass') { stored = 'light'; put(K_THEME, 'light'); }
  applyTheme(stored);
  document.documentElement.setAttribute('data-motion', ls(K_MOTION, 'full') === 'reduce' ? 'reduce' : 'full');
  document.documentElement.setAttribute('data-bar', ls(K_BAR, 'on') === 'off' ? 'off' : 'on');
  applyZoom(ls(K_ZOOM, '100'));

  var savedFont = ls(K_FONT, 'default');
  if (savedFont !== 'default' && find(savedFont)) {
    document.documentElement.setAttribute('data-font', savedFont);
    attachCss(savedFont, function () {});
  }

  /* 站点自带的主题初始化只认浅色与深色，跟随系统需要在它之后重放一次 */
  if (stored === 'auto') {
    setTimeout(function () { applyTheme('auto'); }, 0);
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        if (ls(K_THEME, 'light') === 'auto') applyTheme('auto');
      });
    } catch (e) {}
  }
})();
