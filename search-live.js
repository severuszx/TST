/* TST 站内搜索页：输入实时联想 */
(function () {
  'use strict';
  var q = document.getElementById('q');
  if (!q || !q.parentNode) return;
  var row = q.parentNode;
  if (getComputedStyle(row).position === 'static') row.style.position = 'relative';

  var css = document.createElement('style');
  css.textContent = [
    '.tsg{position:absolute;left:0;right:0;top:100%;margin-top:6px;z-index:60;border-radius:12px;overflow:hidden;',
    'background:#fff;border:1px solid rgba(128,128,128,.25);box-shadow:0 12px 32px rgba(0,0,0,.12);display:none;text-align:left}',
    '.tsg.show{display:block}',
    '.tsg-i{display:flex;align-items:center;gap:8px;padding:10px 14px;font-size:14px;cursor:pointer}',
    '.tsg-i:hover,.tsg-i.active{background:rgba(128,128,128,.1)}',
    '.tsg-i .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.tsg-i .k{flex:none;font-size:11px;opacity:.55;border:1px solid currentColor;border-radius:4px;padding:0 4px}',
    '.tsg-i mark{background:transparent;font-weight:700}',
    '.tsg-e{padding:11px 14px;font-size:13px;opacity:.6}',
    '@media (prefers-color-scheme:dark){.tsg{background:#1b1f1e;border-color:rgba(255,255,255,.16)}}'
  ].join('');
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'tsg';
  box.setAttribute('role', 'listbox');
  row.appendChild(box);

  var items = [], act = -1, seq = 0, timer = null;

  function pref(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function maxN() {
    var n = parseInt(pref('tst-suggest-n', '8'), 10);
    return (n >= 1 && n <= 20) ? n : 8;
  }
  function recent() {
    try { return JSON.parse(localStorage.getItem('tst_search_recent') || '[]') || []; } catch (e) { return []; }
  }

  function close() { box.innerHTML = ''; box.classList.remove('show'); items = []; act = -1; }

  function save(w) {
    if (pref('tst-recent', 'on') === 'off') return;
    try {
      var k = 'tst_search_recent';
      var list = JSON.parse(localStorage.getItem(k) || '[]');
      list = [w].concat(list.filter(function (x) { return x !== w; })).slice(0, maxN());
      localStorage.setItem(k, JSON.stringify(list));
    } catch (e) {}
  }

  function renderRecent() {
    if (pref('tst-recent', 'on') === 'off') { close(); return; }
    var r = recent();
    if (!r.length) { close(); return; }
    render('', r.slice(0, maxN()).map(function (w) { return { w: w, kind: '最近' }; }));
  }

  function go(w) {
    if (!w) return;
    save(w);
    q.value = w;
    var btn = document.getElementById('go');
    if (btn) btn.click();
  }

  function pick(it) {
    close();
    var w = String(it.w || '');
    if (it.page) { location.href = '/index.html#' + it.page; return; }
    if (it.href) { location.href = it.href; return; }
    go(w);
  }

  function render(kw, list) {
    box.innerHTML = '';
    items = list || [];
    act = -1;
    if (!items.length) {
      var e = document.createElement('div');
      e.className = 'tsg-e';
      e.textContent = '无匹配项，回车按关键词检索全文。';
      box.appendChild(e);
      box.classList.add('show');
      return;
    }
    items.forEach(function (it, i) {
      var d = document.createElement('div');
      d.className = 'tsg-i';
      var t = document.createElement('span');
      t.className = 't';
      var low = String(it.w).toLowerCase(), ql = String(kw).toLowerCase(), j = low.indexOf(ql);
      if (ql && j >= 0) {
        t.appendChild(document.createTextNode(it.w.slice(0, j)));
        var m = document.createElement('mark');
        m.textContent = it.w.slice(j, j + ql.length);
        t.appendChild(m);
        t.appendChild(document.createTextNode(it.w.slice(j + ql.length)));
      } else t.textContent = it.w;
      d.appendChild(t);
      if (it.kind) {
        var k = document.createElement('span');
        k.className = 'k';
        k.textContent = it.kind;
        d.appendChild(k);
      }
      d.onmousedown = function (ev) { ev.preventDefault(); };
      d.onclick = function () { pick(it); };
      box.appendChild(d);
    });
    box.classList.add('show');
  }

  function ask(v) {
    v = String(v || '').trim();
    var my = ++seq;
    if (!v) { close(); return; }
    fetch('/api/suggest?q=' + encodeURIComponent(v), { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (my !== seq) return;
        var list = (d && (d.sug || d.items)) || [];
        if (list.length && typeof list[0] === 'string') {
          list = list.map(function (w) { return { w: w, kind: '' }; });
        }
        render(v, list.slice(0, maxN()));
      })
      .catch(function () { if (my === seq) close(); });
  }

  function update() {
    var v = String(q.value || '').trim();
    if (!v) { renderRecent(); return; }
    if (pref('tst-suggest', 'on') === 'off') { close(); return; }
    ask(v);
  }

  q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(update, 130);
  });
  q.addEventListener('focus', function () { update(); });

  q.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      act = e.key === 'ArrowDown' ? (act + 1) % items.length : (act <= 0 ? items.length - 1 : act - 1);
      Array.prototype.forEach.call(box.children, function (c, i) { c.classList.toggle('active', i === act); });
      return;
    }
    if (e.key === 'Enter' && act >= 0 && items[act]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var it = items[act];
      close();
      if (it.page) { location.href = '/index.html#' + it.page; return; }
      if (it.href) { location.href = it.href; return; }
      go(String(it.w || ''));
    }
  }, true);

  document.addEventListener('click', function (e) {
    if (!box.contains(e.target) && e.target !== q) close();
  });
})();
