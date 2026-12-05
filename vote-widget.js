(function () {
  if (document.getElementById('tst-vote-css')) return;
  var css = "#voteCard{border:0!important;background:transparent!important;box-shadow:none!important;padding:0;scroll-margin-top:84px}\n#voteBody{max-width:840px}\n#voteBody .v-tip{font-size:12.5px;color:var(--text-secondary);margin:0 0 12px;line-height:1.7}\n.v-card{background:#fff;border:1px solid rgba(127,127,127,.16);border-radius:14px;padding:16px 18px 14px}\n.v-card+.v-card{margin-top:14px}\n.v-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap}\n.v-head b{font-size:16px;font-weight:600;letter-spacing:-.01em}\n.v-st{font-size:11.5px;color:var(--text-secondary);border:1px solid rgba(127,127,127,.26);border-radius:999px;padding:1px 8px;line-height:1.7}\n.v-st.open{color:#1c7a45;border-color:rgba(28,122,69,.32)}\n.v-card p.v-note{margin:7px 0 4px;font-size:12.5px;line-height:1.7;color:var(--text-secondary)}\n.vo{background:rgba(127,127,127,.045);border:1px solid transparent;padding:10px 13px 9px;cursor:pointer;border-radius:10px;margin-top:8px}\n.vo:hover{background:rgba(127,127,127,.085)}\n.vo:hover .vo-link{color:inherit}\n.vo-top{display:flex;align-items:baseline;gap:10px;font-size:13.5px;line-height:1.55}\n.vo-l{min-width:0}\n.vo-meter{display:flex;align-items:center;gap:10px;margin-top:7px}\n.vo-bar{flex:1;height:5px;border-radius:3px;background:rgba(127,127,127,.15);overflow:hidden}\n.vo-bar i{display:block;height:100%;border-radius:3px;background:rgba(32,36,42,.6);transition:width .25s ease}\n.vo-n{flex:0 0 auto;text-align:left;font-size:12px;line-height:1;color:var(--text-secondary);font-variant-numeric:tabular-nums}\n.vo.me .vo-bar i{background:#1c7a45}\n.vo.me{background:rgba(28,122,69,.07);border-color:rgba(28,122,69,.26)}\n.vo-s{margin-top:5px;font-size:12px;color:var(--text-secondary)}\n.vo-link{flex:0 0 auto;margin-left:auto;font-size:12px;color:var(--text-secondary);text-decoration:underline;white-space:nowrap}\n.vo-me{font-style:normal;font-size:11px;color:#1c7a45;border:1px solid rgba(28,122,69,.3);border-radius:4px;padding:0 4px;margin-left:6px}\n.v-foot{margin-top:10px;padding-top:9px;border-top:1px solid rgba(127,127,127,.12);font-size:11.5px;color:var(--text-secondary)}\n@media (prefers-color-scheme:dark){\n  .v-card{background:#18181b;border-color:rgba(255,255,255,.1)}\n  .vo{background:rgba(255,255,255,.05);border-color:transparent}\n  .vo:hover{background:rgba(255,255,255,.085)}\n  .vo-bar i{background:rgba(229,229,231,.7)}\n  .vo.me{background:rgba(78,201,138,.09);border-color:rgba(78,201,138,.3)}\n  .vo.me .vo-bar i{background:#4ec98a}\n  .v-st.open{color:#4ec98a;border-color:rgba(78,201,138,.38)}\n  .vo-me{color:#4ec98a;border-color:rgba(78,201,138,.38)}\n}\n";
  var st = document.createElement('style');
  st.id = 'tst-vote-css';
  st.textContent = css;
  document.head.appendChild(st);
})();

(function () {
  var body = document.getElementById('voteBody');
  if (!body) return;

  var nav = document.querySelector('[data-nav="vote"]');
  if (nav) {
    nav.classList.remove('nav-disabled');
    nav.removeAttribute('title');
    nav.onclick = null;
  }
  var tabs = document.getElementById('voteTabs');
  if (tabs) tabs.remove();

  var API = (window.TST_VOTE_API || '/vote-api') + '/';
  var tok = '';
  try { tok = localStorage.getItem('tst_token') || ''; } catch (e) {}
  var polls = [], busy = false;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function toast(msg) {
    var t = document.getElementById('tstToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'tstToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:36px;transform:translateX(-50%);z-index:9999;padding:11px 18px;border-radius:10px;background:rgba(24,32,48,.92);color:#fff;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.2);opacity:0;transition:opacity .16s ease;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 2200);
  }

  function cardHtml(p) {
    var html = '<div class="v-card"><div class="v-head"><b>' + esc(p.title) + '</b>';
    html += p.status === 'open'
      ? '<span class="v-st open">进行中 · 剩 ' + p.left + ' 天</span>'
      : '<span class="v-st">已结束</span>';
    html += '</div>';
    if (p.note) html += '<p class="v-note">' + esc(p.note) + '</p>';
    for (var i = 0; i < p.opts.length; i++) {
      var o = p.opts[i];
      var pct = p.total ? Math.round(o.count * 100 / p.total) : 0;
      var me = p.mine === o.oid;
      html += '<div class="vo' + (me ? ' me' : '') + '" data-poll="' + esc(p.id) + '" data-oid="' + esc(o.oid) + '">'
        + '<div class="vo-top"><span class="vo-l">' + esc(o.label) + (me ? '<em class="vo-me">我投的</em>' : '') + '</span>'
        + (o.link ? '<a class="vo-link" href="/watch/?b=' + encodeURIComponent(o.link) + '" data-bv="' + esc(o.link) + '">看这段</a>' : '')
        + '</div>'
        + '<div class="vo-meter"><div class="vo-bar"><i style="width:' + pct + '%"></i></div>'
        + '<span class="vo-n">' + o.count + ' 票' + (p.total ? ' · ' + pct + '%' : '') + '</span></div>'
        + (o.sub ? '<div class="vo-s">' + esc(o.sub) + '</div>' : '')
        + '</div>';
    }
    if (p.total) html += '<div class="v-foot">共 ' + p.total + ' 票</div>';
    html += '</div>';
    return html;
  }

  function paint() {
    var html = '<p class="v-tip">' + (tok ? '一人一票，投了就算数。' : '不投也能看结果，想投先去登录。') + '</p>';
    if (!polls.length) {
      body.innerHTML = '<p class="empty-hint">现在没有进行中的投票。</p>';
      return;
    }
    for (var i = 0; i < polls.length; i++) html += cardHtml(polls[i]);
    body.innerHTML = html;
  }

  function load() {
    var opt = { cache: 'no-store' };
    if (tok) opt.headers = { Authorization: 'Bearer ' + tok };
    fetch(API + 'list', opt)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) { body.innerHTML = '<p class="empty-hint">票数没读出来，刷新再看。</p>'; return; }
        polls = d.polls || [];
        paint();
      })
      .catch(function (e) { body.innerHTML = '<p class="empty-hint">网络不通，刷新再看。</p>'; });
  }

  body.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.vo-link') : null;
    if (a) {
      e.preventDefault();
      e.stopPropagation();
      var bv = a.getAttribute('data-bv');
      if (bv) location.href = '/watch/?b=' + encodeURIComponent(bv);
      return;
    }
    var row = e.target.closest ? e.target.closest('.vo') : null;
    if (!row) return;
    var poll = row.getAttribute('data-poll');
    var oid = row.getAttribute('data-oid');
    var cur = null;
    for (var i = 0; i < polls.length; i++) if (polls[i].id === poll) cur = polls[i];
    if (cur && cur.status !== 'open') { toast('这轮已经结束了'); return; }
    if (!tok) { location.href = '/login.html?next=' + encodeURIComponent('/index.html#vote'); return; }
    if (cur && cur.mine) { toast('这道你投过了'); return; }
    if (busy) return;
    busy = true;
    fetch(API + 'cast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify({ poll: poll, oid: oid })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        busy = false;
        if (d && d.ok) { polls = d.polls || polls; paint(); toast(d.already ? '这票之前就记上了' : '投好了'); return; }
        if (d && d.error === 'login_required') { location.href = '/login.html?next=' + encodeURIComponent('/index.html#vote'); return; }
        if (d && d.error === 'closed') { toast('这轮已经结束了'); load(); return; }
        toast('没投上，过会儿再试');
      })
      .catch(function (e) { busy = false; toast('网络断了，没发出去'); });
  });

  load();
})();
