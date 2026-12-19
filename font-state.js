/* 字体偏好在 head 里落地：先定 data-font，再挂对应字体的样式表，避免首屏闪回系统字 */
(function () {
  var KEY = 'tst-font';
  var FONTS = [
    { id: 'sans', name: '思源黑体', fam: '"Noto Sans SC"', fb: '"PingFang SC","Microsoft YaHei",system-ui,sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.0.0/index.css' },
    { id: 'serif', name: '思源宋体', fam: '"Noto Serif SC"', fb: '"Songti SC",SimSun,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-sc@5.0.0/index.css' },
    { id: 'wenkai', name: '霞鹜文楷', fam: '"LXGW WenKai"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/lxgwwenkai-regular.css' },
    { id: 'kuaile', name: '站酷快乐体', fam: '"ZCOOL KuaiLe"', fb: '"PingFang SC","Microsoft YaHei",sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-kuaile@5.0.0/index.css' },
    { id: 'mashan', name: '马善政楷书', fam: '"Ma Shan Zheng"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/ma-shan-zheng@5.0.0/index.css' },
    { id: 'qingke', name: '站酷庆科黄油体', fam: '"ZCOOL QingKe HuangYou"', fb: '"PingFang SC","Microsoft YaHei",sans-serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-qingke-huangyou@5.0.0/index.css' },
    { id: 'xiaowei', name: '站酷小薇', fam: '"ZCOOL XiaoWei"', fb: '"Songti SC",SimSun,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/zcool-xiaowei@5.0.0/index.css' },
    { id: 'longcang', name: '龙藏体', fam: '"Long Cang"', fb: '"Kaiti SC",KaiTi,serif',
      css: 'https://cdn.jsdelivr.net/npm/@fontsource/long-cang@5.0.0/index.css' },
    { id: 'kai', name: '本机楷体', fam: 'KaiTi,STKaiti,"Kaiti SC"', fb: 'serif', css: '' }
  ];

  window.TST_FONTS = FONTS;

  var rules = [];
  for (var i = 0; i < FONTS.length; i++) {
    rules.push('html[data-font="' + FONTS[i].id + '"] body{font-family:' + FONTS[i].fam + ',' + FONTS[i].fb + '}');
  }
  var st = document.createElement('style');
  st.id = 'tstFontCss';
  st.textContent = rules.join('\n');
  (document.head || document.documentElement).appendChild(st);

  function find(id) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
    return null;
  }

  function dropLinks(keep) {
    var ls = document.querySelectorAll('link[data-tstfont]');
    for (var i = 0; i < ls.length; i++) {
      if (ls[i].getAttribute('data-tstfont') !== keep) ls[i].parentNode.removeChild(ls[i]);
    }
  }

  function ensureLink(id) {
    var f = find(id);
    if (!f || !f.css) return null;
    var old = document.querySelector('link[data-tstfont="' + id + '"]');
    if (old) return old;
    dropLinks(id);
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = f.css;
    l.setAttribute('data-tstfont', id);
    document.head.appendChild(l);
    return l;
  }

  window.TST_fontFind = find;
  window.TST_setFont = function (id) {
    if (!find(id)) id = 'default';
    try { localStorage.setItem(KEY, id); } catch (e) {}
    if (id === 'default') {
      document.documentElement.removeAttribute('data-font');
      dropLinks('');
      return;
    }
    document.documentElement.setAttribute('data-font', id);
    ensureLink(id);
  };

  var saved = 'default';
  try { saved = localStorage.getItem(KEY) || 'default'; } catch (e) {}
  if (saved !== 'default' && find(saved)) {
    document.documentElement.setAttribute('data-font', saved);
    ensureLink(saved);
  }
})();
