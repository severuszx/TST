(function () {
  var API = String(window.TST_VOTE_API || '/vote-api').replace(/\/$/, '');
  var WATCH = { '要不要开一个新服？': 1, '新服开山头还是租聘服？': 1, '新服想玩什么？': 1 };
  var SEEN = 'tst_vote_cd_v1';

  var FALLBACK_END = 1796545800;
  var S = { end: 0, skew: 0, on: false, closed: false, known: '' };

  function nowS() { return Math.floor(Date.now() / 1000) + S.skew; }
  function left() { return Math.max(0, S.end - nowS()); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmt(s) {
    var d = Math.floor(s / 86400);
    var h = Math.floor(s % 86400 / 3600);
    var m = Math.floor(s % 3600 / 60);
    var x = s % 60;
    if (d > 0) return d + ' 天 ' + pad(h) + ' 时';
    if (h > 0) return pad(h) + ':' + pad(m) + ':' + pad(x);
    return pad(m) + ':' + pad(x);
  }

  var css = [
    '.vd-hero{background:#16181d;color:#fff;border-radius:16px;padding:18px 22px 17px;margin:0 0 16px;display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap}',
    '.vd-hero .vd-k{font-size:12px;letter-spacing:.09em;color:rgba(255,255,255,.55);line-height:1.6}',
    '.vd-hero .vd-s{font-size:12.5px;color:rgba(255,255,255,.6);line-height:1.6;margin-top:2px}',
    '.vd-hero .vd-t{font-size:52px;line-height:.94;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.01em;margin-left:auto}',
    '.vd-hero.done{background:#22252b}',
    '.vd-hero.done .vd-t{font-size:30px;letter-spacing:0}',
    '.vd-hero.sm{background:rgba(127,127,127,.07);color:var(--text-secondary);border-radius:12px;padding:12px 16px;align-items:center}',
    '.vd-hero.sm .vd-k,.vd-hero.sm .vd-s{color:var(--text-secondary);font-size:11.5px;line-height:1.5}',
    '.vd-hero.sm .vd-t{font-size:12.5px;color:var(--text,#1b1b1f);margin:0 0 0 auto;width:auto;letter-spacing:0}',
    '@media(max-width:520px){.vd-hero{padding:15px 17px 14px}.vd-hero .vd-t{font-size:42px;margin-left:0;width:100%;margin-top:6px}}',
    '.vd-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9000;display:flex;align-items:center;gap:13px;background:#16181d;color:#fff;border-radius:999px;padding:8px 9px 8px 17px;box-shadow:0 12px 32px rgba(0,0,0,.3);font-size:12.5px;cursor:pointer;max-width:calc(100vw - 28px);user-select:none}',
    '.vd-bar .vd-bk{color:rgba(255,255,255,.62);white-space:nowrap}',
    '.vd-bar b{font-size:21px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.01em;line-height:1}',
    '.vd-bar .vd-go{background:#fff;color:#16181d;border-radius:999px;padding:4px 11px;font-size:11.5px;white-space:nowrap}',
    '.vd-bar.done{cursor:pointer}.vd-bar.done b{display:none}',
    'body.vd-on{padding-bottom:58px}',
    '.vd-mask{position:fixed;inset:0;z-index:10095;background:rgba(9,13,20,.66);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}',
    '.vd-dlg{background:#16181d;color:#fff;border-radius:18px;width:100%;max-width:376px;box-sizing:border-box;padding:23px 22px 19px;box-shadow:0 32px 80px rgba(0,0,0,.4)}',
    '.vd-dlg .vd-k{font-size:11.5px;letter-spacing:.1em;color:rgba(255,255,255,.5)}',
    '.vd-dlg h3{margin:9px 0 0;font-size:17px;font-weight:600;line-height:1.5;letter-spacing:-.01em}',
    '.vd-dlg .vd-t{font-size:54px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums;margin:14px 0 4px;letter-spacing:.01em}',
    '.vd-dlg p{margin:8px 0 0;font-size:12.5px;line-height:1.7;color:rgba(255,255,255,.62)}',
    '.vd-dlg .vd-act{display:flex;gap:9px;margin-top:18px}',
    '.vd-dlg button{flex:1;border:0;border-radius:10px;padding:10px 0;font-size:13px;cursor:pointer;font-family:inherit}',
    '.vd-dlg .vd-pri{background:#fff;color:#16181d;font-weight:600}',
    '.vd-dlg .vd-sec{background:rgba(255,255,255,.1);color:#fff}'
  ].join(String.fromCharCode(10));

  function style() {
    if (document.getElementById('tst-vd-css')) return;
    var el = document.createElement('style');
    el.id = 'tst-vd-css';
    el.textContent = css;
    document.head.appendChild(el);
  }

  function jump() {
    var c = document.getElementById('voteCard') || document.getElementById('voteBody');
    if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
    location.href = '/index.html#vote';
    return false;
  }

  var hero = null;
  var bar = null;
  var mask = null;

  function mount() {
    var body = document.getElementById('voteBody');
    if (body && body.parentNode && !document.getElementById('vdHero')) {
      hero = document.createElement('div');
      hero.id = 'vdHero';
      hero.className = 'vd-hero';
      hero.innerHTML = '<div><div class="vd-k" id="vdHeroK">新服三问 · 距截止</div><div class="vd-s" id="vdHeroSub">到点自动关，票定格</div></div><div class="vd-t" id="vdHeroT">--:--</div>';
      body.parentNode.insertBefore(hero, body);
    }

    if (!document.getElementById('vdBar')) {
      bar = document.createElement('div');
      bar.id = 'vdBar';
      bar.className = 'vd-bar';
      bar.innerHTML = '<span class="vd-bk">新服投票</span><b id="vdBarT">--:--</b><span class="vd-go">去投</span>';
      bar.addEventListener('click', function () { jump(); });
      document.body.appendChild(bar);
      document.body.classList.add('vd-on');
    }
  }

  function fixResult() {
    var body = document.getElementById('voteBody');
    if (!body) return;
    var cards = body.querySelectorAll('.v-card');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].querySelector('.v-head b');
      if (!t || t.textContent.trim() !== '新服开山头还是租聘服？') continue;
      var rows = cards[i].querySelectorAll('.vo');
      for (var j = 0; j < rows.length; j++) {
        var oid = rows[j].getAttribute('data-oid');
        var n = rows[j].querySelector('.vo-n');
        var bar = rows[j].querySelector('.vo-bar i');
        if (oid === 'r20') {
          if (n) n.textContent = '∞ 票 · 100%';
          if (bar) bar.style.width = '100%';
        } else {
          if (n) {
            if (!rows[j].getAttribute('data-n')) rows[j].setAttribute('data-n', n.textContent);
            var keep = String(rows[j].getAttribute('data-n')).split(' 票')[0];
            n.textContent = keep + ' 票 · 0%';
          }
          if (bar) bar.style.width = '0%';
        }
      }
      var f = cards[i].querySelector('.v-foot span');
      if (f) f.textContent = '已封票';
    }
  }

  function paint() {
    var g = document.getElementById('vdGateT');
    if (g) {
      var gl = Math.max(0, (S.end || FALLBACK_END) - nowS());
      g.textContent = fmt(gl);
      if (gl <= 0) {
        var gm = document.getElementById('vdGate');
        if (gm && gm.parentNode) gm.parentNode.removeChild(gm);
      }
    }
    if (!S.on) return;
    var s = left();
    var done = s <= 0;
    var txt = done ? '已截止' : fmt(s);

    var ht = document.getElementById('vdHeroT');
    if (ht) {
      ht.textContent = done ? '结果已定' : fmt(s);
      var h = document.getElementById('vdHero');
      if (h) {
        h.classList.toggle('done', done);
        h.classList.toggle('sm', done);
      }
      var hs = document.getElementById('vdHeroSub');
      if (hs) hs.textContent = done ? '三题投完了，下面还有模组多选' : '到点自动关，票定格';
      var hk = document.getElementById('vdHeroK');
      if (hk) hk.textContent = done ? '新服三问' : '新服三问 · 距截止';
    }

    var bt = document.getElementById('vdBarT');
    if (bt) bt.textContent = txt;
    var b = document.getElementById('vdBar');
    if (b) {
      b.classList.toggle('done', done);
      var bk = b.querySelector('.vd-bk');
      if (bk) bk.textContent = done ? '投票区' : '新服投票';
      var go = b.querySelector('.vd-go');
      if (go) go.textContent = done ? '去投票' : '去投';
    }

    var dt = document.getElementById('vdDlgT');
    if (dt) dt.textContent = txt;
    if (done && mask && mask.parentNode) mask.parentNode.removeChild(mask);

    var body = document.getElementById('voteBody');
    if (body) {
      var cards = body.querySelectorAll('.v-card');
      for (var i = 0; i < cards.length; i++) {
        var bEl = cards[i].querySelector('.v-head b');
        if (!bEl || !WATCH[bEl.textContent.trim()]) continue;
        var stEl = cards[i].querySelector('.v-st');
        if (!stEl) continue;
        stEl.textContent = done ? '已截止' : '剩 ' + txt;
        stEl.className = 'v-st' + (done ? '' : ' open');
      }
    }

    if (done) {
      S.closed = true;
      fixResult();
    }
  }

  function popup() {
    var seen = '';
    try { seen = localStorage.getItem(SEEN) || ''; } catch (e) {}
    if (seen) return;
    if (left() <= 0) return;

    mask = document.createElement('div');
    mask.id = 'vdMask';
    mask.className = 'vd-mask';
    mask.innerHTML = '<div class="vd-dlg"><div class="vd-k">TST · 新服三问</div>' +
      '<h3>开不开新服、山头还是租聘、玩什么</h3>' +
      '<div class="vd-t" id="vdDlgT">--:--</div>' +
      '<p>三题一起投，到点自动关。投完不能改，一题一票。</p>' +
      '<div class="vd-act"><button type="button" class="vd-pri" data-go>现在去投</button><button type="button" class="vd-sec" data-later>先看看</button></div></div>';
    mask.addEventListener('click', function (e) {
      var t = e.target;
      if (t.getAttribute && t.getAttribute('data-go') !== null) {
        close();
        jump();
        return;
      }
      if (t.getAttribute && t.getAttribute('data-later') !== null) { close(); return; }
      if (t === mask) close();
    });
    document.body.appendChild(mask);
  }

  function close() {
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    if (mask && mask.parentNode) mask.parentNode.removeChild(mask);
  }

  function boot(d) {
    var list = (d && d.polls) || [];
    S.skew = (Number(d && d.now) || Math.floor(Date.now() / 1000)) - Math.floor(Date.now() / 1000);
    var ends = [];
    var closedEnds = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p.end_at) continue;
      if (['srvopen', 'srvtype', 'srvmode'].indexOf(p.id) < 0) continue;
      if (p.status === 'open') ends.push(Number(p.end_at));
      else closedEnds.push(Number(p.end_at));
    }
    if (!ends.length && !closedEnds.length) { S.known = 'none'; return; }
    if (!ends.length) {
      S.end = Math.max.apply(null, closedEnds);
      S.closed = true;
    } else {
      S.end = Math.min.apply(null, ends);
    }
    S.known = 'ok';
    S.on = true;
    style();
    mount();
    paint();
    popup();
    paint();
  }

  function gateActive() {
    if (S.known === 'none') return false;
    return nowS() < (S.end || FALLBACK_END);
  }

  var gateOpen = null;

  function gateSheet() {
    if (document.getElementById('vdGate')) return;
    style();
    gateOpen = document.createElement('div');
    gateOpen.id = 'vdGate';
    gateOpen.className = 'vd-mask';
    gateOpen.style.zIndex = '10120';
    gateOpen.innerHTML = '<div class="vd-dlg"><div class="vd-k">TST · 注册暂缓</div>' +
      '<h3>新服三问还在投，投完才开注册</h3>' +
      '<div class="vd-t" id="vdGateT">--:--</div>' +
      '<p>这会儿注册是关的，等这个数走完，刷新这页就能填。已有的账号照常登录，不受影响。</p>' +
      '<div class="vd-act"><button type="button" class="vd-pri" data-ok>知道了</button><button type="button" class="vd-sec" data-jump>去投票</button></div></div>';
    gateOpen.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      if (t.getAttribute('data-jump') !== null) {
        if (gateOpen && gateOpen.parentNode) gateOpen.parentNode.removeChild(gateOpen);
        location.href = '/index.html#vote';
        return;
      }
      if (t.getAttribute('data-ok') !== null || t === gateOpen) {
        if (gateOpen && gateOpen.parentNode) gateOpen.parentNode.removeChild(gateOpen);
      }
    });
    document.body.appendChild(gateOpen);
    paint();
  }

  function onGateClick(e) {
    if (!gateActive()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('[onclick*="viewRegister"]') && !t.closest('#regBtn')) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    gateSheet();
  }

  function onGateSubmit(e) {
    if (!gateActive()) return;
    var f = e.target;
    if (!f || f.id !== 'registerForm') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    gateSheet();
  }

  function start() {
    document.addEventListener('click', onGateClick, true);
    document.addEventListener('submit', onGateSubmit, true);
    setInterval(paint, 1000);
    fetch(API + '/list?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok) boot(d); })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
