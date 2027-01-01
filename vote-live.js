/* TST 官网：投票页 + 顶部搜索实时联想 */
(function () {
  'use strict';
  var TK = 'tst_token';

  function tok() { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } }
  function el(tag, cls, txt) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; }

  function api(path, body) {
    var h = { 'Content-Type': 'application/json' };
    var t = tok();
    if (t) h.Authorization = 'Bearer ' + t;
    return fetch('/vote-api' + path, {
      method: body ? 'POST' : 'GET',
      headers: h,
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store'
    }).then(function (r) { return r.json(); });
  }

  function goto(pid) {
    if (typeof window.switchPage === 'function') { window.switchPage(pid); return; }
    if (location.hash === '#' + pid) {
      try { window.dispatchEvent(new Event('hashchange')); } catch (e) {}
      return;
    }
    location.hash = '#' + pid;
  }

  function sync() {
    var on = location.hash === '#vote';
    var sec = document.getElementById('vote');
    if (sec) sec.classList.toggle('active', on);
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ---------------- 投票页 ---------------- */
  var ERR = {
    login_required: '投票需登录账号。',
    closed: '本投票已结束。',
    not_found: '该选项已不存在，刷新页面后重新选择。',
    db_error: '写入失败，请重试。',
    too_many: '每人只能提交一个自提选项。',
    dup_label: '已有同名选项。'
  };

  var state = { poll: null, pick: '', busy: false };

  function css() {
    if (document.getElementById('tstLiveCss')) return;
    var s = el('style'); s.id = 'tstLiveCss';
    s.textContent = [
      '#vote .lv-wrap{max-width:860px;margin:0 auto;padding:8px 0 40px}',
      '#vote .lv-h{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 6px}',
      '#vote .lv-t{font-size:22px;line-height:1.35;font-weight:600;margin:0}',
      '#vote .lv-meta{font-size:12px;opacity:.62;margin:8px 0 14px;letter-spacing:.02em}',
      '#vote .lv-note{font-size:13px;line-height:1.7;opacity:.78;padding:0;margin:0 0 18px}',
      '#vote .lv-list{display:flex;flex-direction:column;gap:10px}',
      '#vote .lv-opt{position:relative;display:block;width:100%;text-align:left;padding:12px 14px;border:1px solid rgba(128,128,128,.28);border-radius:12px;background:transparent;cursor:pointer;overflow:hidden;color:inherit;font:inherit;transition:border-color .15s,background .15s}',
      '#vote .lv-opt:hover{border-color:rgba(128,128,128,.5)}',
      '#vote .lv-opt.on{border-color:currentColor;background:rgba(128,128,128,.06)}',
      '#vote .lv-opt[disabled]{cursor:default;opacity:.92}',
      '#vote .lv-bar{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(128,128,128,.14);transition:width .35s ease}',
      '#vote .lv-in{position:relative;display:flex;align-items:center;gap:10px}',
      '#vote .lv-lb{font-size:15px;line-height:1.4;flex:1}',
      '#vote .lv-sub{display:block;font-size:12px;opacity:.6;margin-top:4px;line-height:1.5}',
      '#vote .lv-n{font-size:13px;font-variant-numeric:tabular-nums;opacity:.75;white-space:nowrap}',
      '#vote .lv-foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:18px}',
      '#vote .lv-btn{appearance:none;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:14px;padding:8px 20px;border-radius:10px;cursor:pointer}',
      '#vote .lv-btn.pri{background:currentColor;color:#fff;filter:none}',
      '#vote .lv-btn[disabled]{opacity:.45;cursor:not-allowed}',
      '#vote .lv-msg{font-size:13px;line-height:1.6;margin-top:12px}',
      '#vote .lv-msg.bad{color:#d1524a}',
      '#vote .lv-skel{box-sizing:border-box;height:78px;border:1px solid rgba(128,128,128,.14);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}',
      '#vote .lv-skel i{display:block;height:12px;border-radius:4px;background:rgba(128,128,128,.14)}',
      '#vote .lv-skel i+i{width:38%;height:10px}',
      '.suggest-box .suggest-item{padding:9px 14px}',
      '.suggest-box .sg-txt{flex:1}',
      '.suggest-box .sg-kind{margin-left:8px;font-size:11px;line-height:1.5;opacity:.55;border:1px solid currentColor;border-radius:4px;padding:0 4px;flex:none}',
      '.suggest-empty{padding:10px 12px;font-size:13px;opacity:.6}'
    ].join('');
    document.head.appendChild(s);
  }

  function host() {
    var sec = document.getElementById('vote');
    if (sec) return sec;
    sec = document.createElement('section');
    sec.id = 'vote';
    sec.className = 'page';
    var ev = document.getElementById('event');
    if (ev && ev.parentNode) ev.parentNode.insertBefore(sec, ev);
    else (document.querySelector('main') || document.body).appendChild(sec);
    return sec;
  }

  function render(sec) {
    sec.innerHTML = '<div class="lv-wrap">' +
      '<div class="lv-h"><h2 class="lv-t" id="lvTitle"></h2></div>' +
      '<div class="lv-meta" id="lvMeta"></div>' +
      '<p class="lv-note" id="lvNote" hidden></p>' +
      '<div class="lv-list" id="lvList"><div class="lv-skel"><i></i><i></i></div><div class="lv-skel"><i></i><i></i></div><div class="lv-skel"><i></i><i></i></div></div>' +
      '<div class="lv-foot" id="lvFoot"></div>' +
      '<div class="lv-msg" id="lvMsg"></div>' +
      '</div>';
  }

  function paint() {
    var sec = document.getElementById('vote');
    if (!sec) return;
    var p = state.poll;
    var list = sec.querySelector('#lvList');
    var foot = sec.querySelector('#lvFoot');
    var msg = sec.querySelector('#lvMsg');
    msg.className = 'lv-msg';
    msg.textContent = '';

    if (!p) {
      sec.querySelector('#lvTitle').textContent = '投票暂不可用';
      sec.querySelector('#lvMeta').textContent = '';
      list.innerHTML = '';
      foot.innerHTML = '';
      msg.className = 'lv-msg bad';
      msg.textContent = '投票数据读取失败，请刷新页面重试。';
      return;
    }

    sec.querySelector('#lvTitle').textContent = p.title;
    var note = sec.querySelector('#lvNote');
    if (p.note) { note.textContent = p.note; note.hidden = false; }
    var meta = p.status === 'open'
      ? (p.end_at ? '剩余 ' + p.left + ' 天' : '进行中') + ' · 已有 ' + p.total + ' 人投票'
      : '已结束 · 共 ' + p.total + ' 人投票';
    sec.querySelector('#lvMeta').textContent = meta;

    var max = 1;
    p.opts.forEach(function (o) { if (o.count > max) max = o.count; });
    var mineLb = '';
    list.innerHTML = '';
    p.opts.forEach(function (o) {
      if (o.oid === p.mine) mineLb = o.label;
      var b = el('button', 'lv-opt' + (o.oid === state.pick ? ' on' : ''));
      b.type = 'button';
      b.setAttribute('data-oid', o.oid);
      var pct = p.total ? Math.round(o.count * 100 / p.total) : 0;
      b.innerHTML = '<span class="lv-bar" style="width:' + (p.status === 'open' && !p.mine ? 0 : Math.round(o.count * 100 / max)) + '%"></span>' +
        '<span class="lv-in"><span class="lv-lb">' + esc(o.label) +
        (o.sub ? '<span class="lv-sub">' + esc(o.sub) + '</span>' : '') +
        (o.by ? '<span class="lv-sub">由 ' + esc(o.by) + ' 提交</span>' : '') +
        '</span><span class="lv-n">' + (p.status === 'open' && !p.mine ? '' : o.count + ' 票 ' + pct + '%') + '</span></span>';
      b.onclick = function () {
        if (p.status !== 'open') return;
        state.pick = o.oid;
        paint();
      };
      list.appendChild(b);
    });

    foot.innerHTML = '';
    if (p.status !== 'open') {
      msg.textContent = '投票已截止，结果按票数排序保留。';
    } else if (!tok()) {
      var a = el('a', 'lv-btn', '登录后投票');
      a.href = '/login?next=' + encodeURIComponent('/index.html%23vote');
      a.style.textDecoration = 'none';
      foot.appendChild(a);
      if (p.total) msg.textContent = '当前 ' + p.total + ' 票，票数在登录后才计入。';
    } else {
      var b2 = el('button', 'lv-btn pri', p.mine ? '改投' : '提交投票');
      b2.type = 'button';
      b2.disabled = !state.pick || state.pick === p.mine || state.busy;
      b2.onclick = function () { submit(state.pick); };
      foot.appendChild(b2);
      if (p.mine && mineLb) {
        var t = el('span', 'lv-msg', '已投：' + mineLb + '。选择其他项可改投，改投后原记录被覆盖。');
        t.style.marginTop = '0';
        foot.appendChild(t);
      } else if (p.opts.every(function (o) { return o.count === 0; })) {
        var t2 = el('span', 'lv-msg', '还没有人提交。');
        t2.style.marginTop = '0';
        foot.appendChild(t2);
      }
    }
  }

  function submit(oid) {
    if (!oid || state.busy) return;
    state.busy = true;
    paint();
    api('', { poll: state.poll.id, oid: oid, change: true }).then(function (d) {
      state.busy = false;
      if (!d || !d.ok) {
        var sec = document.getElementById('vote');
        var msg = sec && sec.querySelector('#lvMsg');
        if (msg) { msg.className = 'lv-msg bad'; msg.textContent = ERR[d && d.error] || '提交失败，请重试。'; }
        paint();
        return;
      }
      state.poll = d.poll || (d.polls && d.polls[0]) || state.poll;
      state.pick = state.poll.mine || oid;
      paint();
      var m2 = document.querySelector('#vote #lvMsg');
      if (m2) m2.textContent = '已记录：' + (labelOf(state.poll, state.pick) || state.pick) + '。';
    }).catch(function () {
      state.busy = false;
      paint();
      var sec = document.getElementById('vote');
      var msg = sec && sec.querySelector('#lvMsg');
      if (msg) { msg.className = 'lv-msg bad'; msg.textContent = '网络请求未送达，票数未写入，请重试。'; }
    });
  }

  function labelOf(p, oid) {
    for (var i = 0; i < p.opts.length; i++) if (p.opts[i].oid === oid) return p.opts[i].label;
    return '';
  }

  function load() {
    var sec = host();
    if (sec.dataset.lvReady !== '1') {
      css();
      sec.dataset.lvReady = '1';
      render(sec);
    }
    api('').then(function (d) {
      state.poll = (d && d.ok && d.polls && d.polls[0]) || null;
      state.pick = (state.poll && state.poll.mine) || '';
      paint();
    }).catch(function () {
      state.poll = null;
      paint();
    });
  }

  /* ---------------- 导航 ---------------- */
  function mark() {
    var n = document.querySelector('.nav-link[data-nav="vote"]');
    if (!n) return;
    document.querySelectorAll('.nav-link').forEach(function (x) { if (x !== n) x.classList.remove('active'); });
    n.classList.add('active');
  }

  function nav() {
    if (document.querySelector('.nav-link[data-nav="vote"]')) return;
    var main = document.querySelector('.main-nav');
    if (!main) return;
    var b = document.createElement('button');
    b.className = 'nav-link';
    b.setAttribute('data-nav', 'vote');
    b.type = 'button';
    b.textContent = '投票';
    b.onclick = function () {
      goto('vote');
      mark();
      setTimeout(mark, 60);
      setTimeout(mark, 220);
    };
    var more = document.getElementById('navMore');
    if (more && more.parentNode === main) main.insertBefore(b, more);
    else main.appendChild(b);

    var list = document.querySelector('#tstDrawer .list');
    if (list && !list.querySelector('[data-lv="vote"]')) {
      var d = document.createElement('button');
      d.type = 'button';
      d.textContent = '投票';
      d.setAttribute('data-lv', 'vote');
      d.onclick = function () {
        var dr = document.getElementById('tstDrawer');
        if (dr) dr.classList.remove('open');
        b.click();
      };
      list.insertBefore(d, list.firstChild);
    }
    if (location.hash === '#vote') { goto('vote'); mark(); }
  }

  /* ---------------- 顶部搜索实时联想 ---------------- */
  function search() {
    var old = document.getElementById('globalSearchInput');
    var box = document.getElementById('globalSuggest');
    if (!old || !box) return;
    var inp = old.cloneNode(true);
    old.parentNode.replaceChild(inp, old);
    inp.value = '';
    var items = [], act = -1, seq = 0, timer = null;

    function close() { box.innerHTML = ''; box.classList.remove('show'); items = []; act = -1; }
    function open() { box.classList.add('show'); }

    function render(q, list) {
      box.innerHTML = '';
      items = list || [];
      act = -1;
      if (!items.length) {
        box.appendChild(el('div', 'suggest-empty', '无匹配项。'));
        open();
        return;
      }
      items.forEach(function (it, i) {
        var d = el('div', 'suggest-item');
        d.setAttribute('data-i', i);
        var s = el('span', 'sg-txt');
        var low = String(it.w).toLowerCase(), ql = String(q).toLowerCase(), j = low.indexOf(ql);
        if (ql && j >= 0) {
          s.appendChild(document.createTextNode(it.w.slice(0, j)));
          var m = el('mark', null, it.w.slice(j, j + ql.length));
          s.appendChild(m);
          s.appendChild(document.createTextNode(it.w.slice(j + ql.length)));
        } else s.textContent = it.w;
        d.appendChild(s);
        if (it.kind) d.appendChild(el('span', 'sg-kind', it.kind));
        d.onmousedown = function (e) { e.preventDefault(); };
        d.onclick = function () { pick(it); };
        box.appendChild(d);
      });
      open();
    }

    function submitSearch(w) {
      if (typeof window.doGlobalSearch === 'function') { window.doGlobalSearch(w); return; }
      var btn = document.getElementById('globalSearchBtn');
      if (btn) btn.click();
    }

    function pick(it) {
      var w = String(it.w || '');
      close();
      if (it.page) {
        inp.value = '';
        goto(it.page);
        return;
      }
      if (it.href) { location.href = it.href; return; }
      if (it.kind === '问句') { location.href = '/search?q=' + encodeURIComponent(w); return; }
      inp.value = w;
      submitSearch(w);
    }

    function ask(q) {
      q = String(q || '').trim();
      var my = ++seq;
      if (q.length < 1) { close(); return; }
      fetch('/api/suggest?q=' + encodeURIComponent(q), { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (my !== seq) return;
          var list = (d && (d.sug || d.items)) || [];
          if (list.length && typeof list[0] === 'string') list = list.map(function (w) { return { w: w, kind: '' }; });
          render(q, list);
        })
        .catch(function () { if (my === seq) close(); });
    }

    inp.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { ask(inp.value); }, 130);
    });
    inp.addEventListener('focus', function () { if (inp.value.trim()) ask(inp.value); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!items.length) return;
        e.preventDefault();
        act = e.key === 'ArrowDown' ? (act + 1) % items.length : (act <= 0 ? items.length - 1 : act - 1);
        Array.prototype.forEach.call(box.children, function (c, i) { c.classList.toggle('active', i === act); });
        return;
      }
      if (e.key === 'Enter') {
        if (act >= 0 && items[act]) { e.preventDefault(); pick(items[act]); return; }
        close();
        submitSearch(inp.value);
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-row') && e.target !== inp) close();
    });
  }

  function boot() {
    css();
    load();
    nav();
    search();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.addEventListener('hashchange', function () { sync(); });
})();
