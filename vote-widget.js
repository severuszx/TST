(function () {
  if (document.getElementById('tst-vote-css')) return;
  var DK = ':is(html[data-theme="dark"],html[data-theme="glass"])';
  var css = [
    '#voteCard{border:0!important;background:transparent!important;box-shadow:none!important;padding:0;scroll-margin-top:84px}',
    '#voteBody{max-width:900px}',
    '#voteBody .v-tip{font-size:12.5px;color:var(--text-secondary);margin:0 0 14px;line-height:1.7}',
    '.v-card{background:var(--card,#fff);border:1px solid rgba(127,127,127,.16);border-radius:14px;padding:16px 18px 14px}',
    '.v-card+.v-card{margin-top:16px}',
    '.v-head{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap}',
    '.v-head b{font-size:16px;font-weight:600;letter-spacing:-.01em}',
    '.v-st{font-size:11.5px;color:var(--text-secondary);border:1px solid rgba(127,127,127,.26);border-radius:999px;padding:1px 8px;line-height:1.7}',
    '.v-st.open{color:#1c7a45;border-color:rgba(28,122,69,.32)}',
    '.v-card p.v-note{margin:7px 0 10px;font-size:12.5px;line-height:1.7;color:var(--text-secondary)}',
    '.v-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}',
    '.vg{border:1px solid rgba(127,127,127,.16);border-radius:10px;overflow:hidden;cursor:pointer;background:rgba(127,127,127,.04);position:relative;transition:border-color .15s ease}',
    '.vg:hover{border-color:rgba(127,127,127,.4)}',
    '.vg.me{border-color:rgba(28,122,69,.55);box-shadow:0 0 0 1px rgba(28,122,69,.3) inset}',
    '.vg-img{aspect-ratio:3/4;background:rgba(127,127,127,.07);display:block;width:100%;object-fit:cover}',
    '.vg-no{aspect-ratio:3/4;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-secondary)}',
    '.vg-info{padding:7px 9px 8px}',
    '.vg-name{font-size:13px;line-height:1.4;display:flex;align-items:center;gap:5px}',
    '.vg-sub{font-size:11.5px;color:var(--text-secondary);margin-top:1px;line-height:1.45}',
    '.vg-bar{height:3px;border-radius:2px;background:rgba(127,127,127,.16);overflow:hidden;margin-top:7px}',
    '.vg-bar i{display:block;height:100%;background:rgba(32,36,42,.55)}',
    '.vg.me .vg-bar i{background:#1c7a45}',
    '.vg-n{font-size:11px;color:var(--text-secondary);margin-top:4px;font-variant-numeric:tabular-nums}',
    '.v-me{font-style:normal;font-size:10.5px;color:#1c7a45;border:1px solid rgba(28,122,69,.32);border-radius:4px;padding:0 4px;line-height:1.6;flex:none}',
    '.v-list .vo{background:rgba(127,127,127,.045);border:1px solid transparent;padding:10px 13px 9px;cursor:pointer;border-radius:10px;margin-top:8px}',
    '.v-list .vo:hover{background:rgba(127,127,127,.085)}',
    '.vo-top{display:flex;align-items:baseline;gap:10px;font-size:13.5px;line-height:1.55}',
    '.vo-l{min-width:0}',
    '.vo-link{flex:0 0 auto;margin-left:auto;font-size:12px;color:var(--text-secondary);text-decoration:underline;white-space:nowrap}',
    '.vo-meter{display:flex;align-items:center;gap:10px;margin-top:7px}',
    '.vo-bar{flex:1;height:5px;border-radius:3px;background:rgba(127,127,127,.15);overflow:hidden}',
    '.vo-bar i{display:block;height:100%;border-radius:3px;background:rgba(32,36,42,.6);transition:width .25s ease}',
    '.vo-n{flex:0 0 auto;font-size:12px;line-height:1;color:var(--text-secondary);font-variant-numeric:tabular-nums}',
    '.vo.me .vo-bar i{background:#1c7a45}',
    '.vo.me{background:rgba(28,122,69,.07);border-color:rgba(28,122,69,.26)}',
    '.vo-s{margin-top:5px;font-size:12px;color:var(--text-secondary)}',
    '.v-foot{margin-top:12px;padding-top:10px;border-top:1px solid rgba(127,127,127,.12);display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:11.5px;color:var(--text-secondary)}',
    '.v-add{border:1px dashed rgba(127,127,127,.42);background:none;color:var(--text-secondary);font-size:12px;padding:4px 11px;border-radius:8px;cursor:pointer;font-family:inherit}',
    '.v-add:hover{border-color:rgba(127,127,127,.7);color:var(--text)}',
    '.v-form{margin-top:10px;padding:12px 13px;border-radius:10px;background:rgba(127,127,127,.05);display:none}',
    '.v-form.on{display:block}',
    '.v-form label{display:block;font-size:12px;color:var(--text-secondary);margin-bottom:5px}',
    '.v-form input[type=text],.v-form textarea{width:100%;box-sizing:border-box;border:1px solid rgba(127,127,127,.26);border-radius:8px;padding:8px 10px;font-size:13px;font-family:inherit;background:var(--card,#fff);color:var(--text);outline:none}',
    '.v-form input[type=text]:focus,.v-form textarea:focus{border-color:rgba(127,127,127,.55)}',
    '.v-form textarea{resize:vertical;min-height:52px;margin-top:9px}',
    '.v-form .row{margin-top:9px}',
    '.v-form .act{display:flex;align-items:center;gap:10px;margin-top:11px;flex-wrap:wrap}',
    '.v-btn{border:0;border-radius:8px;background:#20242a;color:#fff;font-size:12.5px;padding:7px 16px;cursor:pointer;font-family:inherit}',
    '.v-btn:disabled{opacity:.5;cursor:default}',
    '.v-pick{font-size:12px;color:var(--text-secondary);border:1px solid rgba(127,127,127,.28);border-radius:8px;padding:5px 10px;cursor:pointer;background:none;font-family:inherit}',
    '.v-thumb{width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid rgba(127,127,127,.2);display:none}',
    '.v-thumb.on{display:block}',
    '.v-lb{position:fixed;inset:0;z-index:10090;background:rgba(8,12,20,.82);display:none;align-items:center;justify-content:center;padding:24px;cursor:zoom-out}',
    '.v-lb.on{display:flex}',
    '.v-lb img{max-width:min(92vw,720px);max-height:88vh;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.4)}',
    DK+' .v-card{background:#18181b;border-color:rgba(255,255,255,.1)}',
    DK+' .v-list .vo{background:rgba(255,255,255,.05)}',
    DK+' .v-list .vo:hover{background:rgba(255,255,255,.085)}',
    DK+' .vo-bar i{background:rgba(229,229,231,.7)}',
    DK+' .vo.me{background:rgba(78,201,138,.09);border-color:rgba(78,201,138,.3)}',
    DK+' .vo.me .vo-bar i,'+DK+' .vg.me .vg-bar i{background:#4ec98a}',
    DK+' .v-st.open{color:#4ec98a;border-color:rgba(78,201,138,.38)}',
    DK+' .v-me{color:#4ec98a;border-color:rgba(78,201,138,.38)}',
    DK+' .vg.me{border-color:rgba(78,201,138,.5)}',
    DK+' .v-btn{background:#e5e5e7;color:#18181b}',
    DK+' .v-form input[type=text],'+DK+' .v-form textarea{background:#111114;border-color:rgba(255,255,255,.16)}',
    '.v-multi-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--text-secondary);margin:9px 0 2px;line-height:1.7}',
    '.v-multi-bar b{color:#1c7a45;font-size:14px;font-variant-numeric:tabular-nums;margin:0 1px}',
    '.v-multi-bar .v-clr{margin-left:auto;border:0;background:none;color:var(--text-secondary);font-size:11.5px;text-decoration:underline;cursor:pointer;font-family:inherit;padding:0}',
    '.vo-box{flex:none;width:15px;height:15px;border:1.5px solid rgba(127,127,127,.45);border-radius:4px;display:inline-flex;align-items:center;justify-content:center;margin-right:8px;font-size:10px;line-height:1;color:#fff;transition:background .12s ease,border-color .12s ease}',
    '.vo.multi .vo-top{align-items:center}',
    '.vo.on{background:rgba(28,122,69,.075);border-color:rgba(28,122,69,.28)}',
    '.vo.on .vo-box{background:#1c7a45;border-color:#1c7a45}',
    '.v-grp{font-size:11.5px;letter-spacing:.09em;color:var(--text-secondary);margin:16px 2px 0;line-height:1.6}',
    '.v-list>.v-grp:first-child{margin-top:4px}',
    DK+' .v-multi-bar b{color:#4ec98a}',
    DK+' .vo.on{background:rgba(78,201,138,.09);border-color:rgba(78,201,138,.3)}',
    DK+' .vo.on .vo-box{background:#4ec98a;border-color:#4ec98a}'
  ].join(String.fromCharCode(10));
  var st = document.createElement('style');
  st.id = 'tst-vote-css';
  st.textContent = css;
  document.head.appendChild(st);
})();

(function () {
  var body = document.getElementById('voteBody');
  if (!body) return;
  body.setAttribute('data-ready', '1');

  var nav = document.querySelector('[data-nav="vote"]');
  if (nav) {
    nav.classList.remove('nav-disabled');
    nav.removeAttribute('title');
    nav.onclick = null;
  }
  var tabs = document.getElementById('voteTabs');
  if (tabs) tabs.remove();

  var API = (window.TST_VOTE_API || '/vote-api').replace(/\/$/, '') + '/';
  var tok = '';
  try { tok = localStorage.getItem('tst_token') || ''; } catch (e) {}

  var polls = [];
  var busy = false;
  var formOpen = {};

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
      t.style.cssText = 'position:fixed;left:50%;bottom:36px;transform:translateX(-50%);z-index:9999;padding:11px 18px;border-radius:10px;background:rgba(24,32,48,.92);color:#fff;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.2);opacity:0;transition:opacity .16s ease;pointer-events:none;max-width:80vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 2400);
  }

  function loginUrl() {
    return '/login.html?next=' + encodeURIComponent('/index.html#vote');
  }

  function gridHtml(p) {
    var html = '<div class="v-grid">';
    for (var i = 0; i < p.opts.length; i++) {
      var o = p.opts[i];
      var pct = p.total ? Math.round(o.count * 100 / p.total) : 0;
      var me = p.mine === o.oid;
      html += '<div class="vg' + (me ? ' me' : '') + '" data-poll="' + esc(p.id) + '" data-oid="' + esc(o.oid) + '">';
      if (o.img) {
        html += '<img class="vg-img" src="' + esc(o.img) + '" alt="' + esc(o.label) + '" loading="lazy" data-big="' + esc(o.img) + '">';
      } else {
        html += '<div class="vg-no">没配图</div>';
      }
      html += '<div class="vg-info"><div class="vg-name">' + esc(o.label) + (me ? '<em class="v-me">我投的</em>' : '') + '</div>';
      if (o.sub) html += '<div class="vg-sub">' + esc(o.sub) + '</div>';
      if (o.by) html += '<div class="vg-sub">by ' + esc(o.by) + '</div>';
      html += '<div class="vg-bar"><i style="width:' + pct + '%"></i></div>';
      html += '<div class="vg-n">' + o.count + ' 票' + (p.total ? ' · ' + pct + '%' : '') + '</div>';
      html += '</div></div>';
    }
    html += '</div>';
    return html;
  }

  function listHtml(p) {
    var multi = !!p.multi;
    var mineSet = {};
    if (multi) (p.picked || []).forEach(function (x) { mineSet[x] = 1; });
    var html = '<div class="v-list">';
    var lastGrp = '';
    for (var i = 0; i < p.opts.length; i++) {
      var o = p.opts[i];
      if (multi && o.grp && o.grp !== lastGrp) {
        html += '<div class="v-grp">' + esc(o.grp) + '</div>';
        lastGrp = o.grp;
      }
      var pct = p.total ? Math.round(o.count * 100 / p.total) : 0;
      var me = multi ? !!mineSet[o.oid] : (p.mine === o.oid);
      var cls = 'vo' + (multi ? ' multi' : '') + (multi ? (me ? ' on' : '') : (me ? ' me' : ''));
      html += '<div class="' + cls + '" data-poll="' + esc(p.id) + '" data-oid="' + esc(o.oid) + '">';
      html += '<div class="vo-top">';
      if (multi) html += '<span class="vo-box">' + (me ? '✓' : '') + '</span>';
      html += '<span class="vo-l">' + esc(o.label) + (!multi && me ? '<em class="v-me">我投的</em>' : '') + '</span>';
      if (o.link) html += '<a class="vo-link" href="/watch/?b=' + encodeURIComponent(o.link) + '" data-bv="' + esc(o.link) + '">看这段</a>';
      html += '</div>';
      html += '<div class="vo-meter"><div class="vo-bar"><i style="width:' + pct + '%"></i></div><span class="vo-n">' + o.count + (multi ? ' 人' : ' 票') + (p.total ? ' · ' + pct + '%' : '') + '</span></div>';
      if (o.sub) html += '<div class="vo-s">' + esc(o.sub) + '</div>';
      if (o.by) html += '<div class="vo-s">by ' + esc(o.by) + '</div>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function formHtml(p) {
    var withImg = p.id === 'look' || p.id === 'mod';
    var on = formOpen[p.id] ? ' on' : '';
    var lab = p.id === 'look' ? '你画/找的形象叫什么？' : (p.id === 'name' ? '你想的名字' : (p.id === 'mod' ? '你要加的模组叫什么？' : '你想玩的玩法'));
    var ph1 = p.id === 'look' ? '两个到十六个字' : (p.id === 'name' ? '两个到十六个字，别太长' : (p.id === 'mod' ? '写全名，两个到十六个字' : '玩法名字，两个到十六个字'));
    var ph2 = p.id === 'srvmode' ? '一句话说规则，选填' : (p.id === 'mod' ? '一句话说它是干嘛的，选填' : '一句话说明，选填');
    var hint = p.id === 'mod' ? '每人限传一个，传完别人也能勾它' : (tok ? '提交后直接进投票列表' : '要先登录才能提交');
    var html = '<div class="v-form' + on + '" data-form="' + esc(p.id) + '">';
    html += '<label>' + lab + '</label>';
    html += '<input type="text" maxlength="16" placeholder="' + ph1 + '" data-f="label">';
    html += '<textarea maxlength="40" placeholder="' + ph2 + '" data-f="note"></textarea>';
    if (withImg) {
      html += '<div class="row"><button type="button" class="v-pick" data-pick>选一张图</button> <img class="v-thumb" data-thumb alt=""></div>';
      html += '<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" data-file>';
    }
    html += '<div class="act"><button type="button" class="v-btn" data-submit>提交</button>';
    html += '<span style="font-size:11.5px;color:var(--text-secondary)">' + hint + '</span></div>';
    html += '</div>';
    return html;
  }

  function cardHtml(p) {
    var multi = !!p.multi;
    var picked = p.picked || [];
    var html = '<div class="v-card"><div class="v-head"><b>' + esc(p.title) + '</b>';
    html += p.status === 'open'
      ? '<span class="v-st open">进行中 · 剩 ' + p.left + ' 天</span>'
      : '<span class="v-st">已结束</span>';
    if (multi) html += '<span class="v-st">多选</span>';
    html += '</div>';
    if (p.note) html += '<p class="v-note">' + esc(p.note) + '</p>';
    if (multi && p.status === 'open') {
      html += '<div class="v-multi-bar">已选 <b>' + picked.length + '</b> / ' + p.max + ' 个' + (picked.length >= p.max ? '，满了，想换先取消一个' : '') + '</div>';
    }
    html += (p.id === 'look') ? gridHtml(p) : listHtml(p);
    html += '<div class="v-foot"><span>' + (multi ? '共 ' + p.total + ' 人参与' : '共 ' + p.total + ' 票') + '</span>';
    if (p.status === 'open' && p.id !== 'srvopen' && p.id !== 'srvtype') {
      var addTxt = p.id === 'look' ? '我也有个人选，投稿' : (p.id === 'name' ? '我想到一个名字' : (p.id === 'mod' ? '我上传一个模组' : '我有个玩法想投'));
      html += '<button type="button" class="v-add" data-add="' + esc(p.id) + '">' + addTxt + '</button>';
    }
    html += '</div>';
    if (p.status === 'open' && p.id !== 'srvopen' && p.id !== 'srvtype') html += formHtml(p);
    html += '</div>';
    return html;
  }

  function paint() {
    var anyMulti = false;
    for (var k = 0; k < polls.length; k++) if (polls[k].multi) anyMulti = true;
    var tip = anyMulti
      ? (tok ? '多选的题能勾好几个，勾错再点一下取消；单选题投完不能改。投稿会进列表，别人也能投。' : '不投也能看结果，想投先去登录。')
      : (tok ? '一人一票，投完不能改。下面的投稿也会进投票，别人可以投它。' : '不投也能看结果，想投先去登录。投稿也要登录。');
    var html = '<p class="v-tip">' + tip + '</p>';
    if (!polls.length) {
      body.innerHTML = '<p class="empty-hint">现在没有进行中的投票。</p>';
      return;
    }
    for (var i = 0; i < polls.length; i++) html += cardHtml(polls[i]);
    body.innerHTML = html;
  }

  function find(poll, oid) {
    for (var i = 0; i < polls.length; i++) if (polls[i].id === poll) return polls[i];
    return null;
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
      .catch(function () { body.innerHTML = '<p class="empty-hint">网络不通，刷新再看。</p>'; });
  }

  function cast(poll, oid, on) {
    var cur = find(poll, oid);
    if (!cur) return;
    if (cur.status !== 'open') { toast('这轮已经结束了'); return; }
    if (!tok) { location.href = loginUrl(); return; }
    var multi = !!cur.multi;
    if (!multi && cur.mine) { toast('这道你投过了'); return; }
    if (busy) return;
    busy = true;
    var payload = { poll: poll, oid: oid };
    if (multi) payload.on = !!on;
    fetch(API + 'cast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        busy = false;
        if (d && d.ok) {
          polls = d.polls || polls;
          paint();
          if (multi) toast(on ? '勾上了' : '取消了');
          else toast(d.already ? '这票之前就记上了' : '投好了');
          return;
        }
        if (d && d.error === 'login_required') { location.href = loginUrl(); return; }
        if (d && d.error === 'closed') { toast('这轮已经结束了'); load(); return; }
        if (d && d.error === 'too_many') { toast('最多勾 ' + (cur.max || 10) + ' 个，先取消一个'); load(); return; }
        toast('没投上，过会儿再试');
      })
      .catch(function () { busy = false; toast('网络断了，没发出去'); });
  }

  function shrink(file, cb, onErr) {
    var fr = new FileReader();
    fr.onerror = function () { onErr('图读不出来'); };
    fr.onload = function () {
      var im = new Image();
      im.onerror = function () { onErr('这张图打不开'); };
      im.onload = function () {
        var max = 900;
        var w = im.width;
        var h = im.height;
        if (w > max || h > max) {
          var r = Math.min(max / w, max / h);
          w = Math.round(w * r);
          h = Math.round(h * r);
        }
        var cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        var cx = cv.getContext('2d');
        cx.fillStyle = '#ffffff';
        cx.fillRect(0, 0, w, h);
        cx.drawImage(im, 0, 0, w, h);
        var q = 0.84;
        var url = cv.toDataURL('image/jpeg', q);
        while (url.length > 1450 * 1024 && q > 0.4) {
          q -= 0.12;
          url = cv.toDataURL('image/jpeg', q);
        }
        if (url.length > 1600 * 1024) { onErr('图压不小，换一张小点的'); return; }
        cb(url);
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function submit(form) {
    var poll = form.getAttribute('data-form');
    var labelEl = form.querySelector('[data-f="label"]');
    var noteEl = form.querySelector('[data-f="note"]');
    var thumb = form.querySelector('[data-thumb]');
    var btn = form.querySelector('[data-submit]');
    var label = (labelEl && labelEl.value || '').trim();
    if (label.length < 2) { toast('至少写两个字'); if (labelEl) labelEl.focus(); return; }
    if (!tok) { location.href = loginUrl(); return; }
    if (busy) return;
    busy = true;
    if (btn) { btn.disabled = true; btn.textContent = '提交中'; }
    var payload = { poll: poll, label: label, note: (noteEl && noteEl.value || '').trim() };
    if (thumb && thumb.getAttribute('data-src')) payload.img = thumb.getAttribute('data-src');
    fetch(API + 'submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        busy = false;
        if (btn) { btn.disabled = false; btn.textContent = '提交'; }
        if (d && d.ok) {
          polls = d.polls || polls;
          formOpen[poll] = false;
          paint();
          toast('投上去了，已经进列表');
          return;
        }
        var map = {
          login_required: '要先登录',
          too_many: poll === 'mod' ? '每人只能传一个，你已经传过了' : '这个投票你最多提两个',
          dup_label: '已经有人提过这个了',
          bad_label: '两到十六个字',
          img_too_big: '图太大，压一下再传',
          closed: '这轮已经结束了',
          db_error: '服务器没存上，过会儿再试'
        };
        toast((d && map[d.error]) || '没提交上，过会儿再试');
        if (d && d.error === 'login_required') location.href = loginUrl();
      })
      .catch(function () {
        busy = false;
        if (btn) { btn.disabled = false; btn.textContent = '提交'; }
        toast('网络断了，没发出去');
      });
  }

  function lightbox(src) {
    var lb = document.getElementById('tstVoteLb');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'tstVoteLb';
      lb.className = 'v-lb';
      lb.innerHTML = '<img alt="">';
      lb.addEventListener('click', function () { lb.classList.remove('on'); });
      document.body.appendChild(lb);
    }
    lb.querySelector('img').src = src;
    lb.classList.add('on');
  }

  body.addEventListener('click', function (e) {
    var t = e.target;
    var a = t.closest ? t.closest('.vo-link') : null;
    if (a) {
      e.preventDefault();
      e.stopPropagation();
      var bv = a.getAttribute('data-bv');
      if (bv) location.href = '/watch/?b=' + encodeURIComponent(bv);
      return;
    }
    var big = t.closest ? t.closest('[data-big]') : null;
    if (big) {
      e.stopPropagation();
      lightbox(big.getAttribute('data-big'));
      return;
    }
    var add = t.closest ? t.closest('[data-add]') : null;
    if (add) {
      var pid = add.getAttribute('data-add');
      formOpen[pid] = !formOpen[pid];
      var f = body.querySelector('[data-form="' + pid + '"]');
      if (f) f.classList.toggle('on', !!formOpen[pid]);
      return;
    }
    var pick = t.closest ? t.closest('[data-pick]') : null;
    if (pick) {
      var form0 = pick.closest('.v-form');
      var fi = form0 && form0.querySelector('[data-file]');
      if (fi) fi.click();
      return;
    }
    var sub = t.closest ? t.closest('[data-submit]') : null;
    if (sub) {
      var form1 = sub.closest('.v-form');
      if (form1) submit(form1);
      return;
    }
    var row = t.closest ? t.closest('[data-poll][data-oid]') : null;
    if (!row) return;
    var pid = row.getAttribute('data-poll');
    var oid = row.getAttribute('data-oid');
    var cur = find(pid, oid);
    if (cur && cur.multi) {
      var on = (cur.picked || []).indexOf(oid) < 0;
      cast(pid, oid, on);
    } else {
      cast(pid, oid);
    }
  });

  body.addEventListener('change', function (e) {
    var fi = e.target;
    if (!fi || fi.getAttribute('data-file') === null) return;
    var file = fi.files && fi.files[0];
    if (!file) return;
    var form = fi.closest('.v-form');
    var thumb = form && form.querySelector('[data-thumb]');
    shrink(file, function (url) {
      if (!thumb) return;
      thumb.src = url;
      thumb.setAttribute('data-src', url);
      thumb.classList.add('on');
    }, function (msg) { toast(msg); });
  });

  load();
})();
