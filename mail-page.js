/* TST 站内邮件：入口位于个人中心「我的」，不出现在站点导航 */
(function () {
  if (window.__tstMailReady) return;
  window.__tstMailReady = true;

  var CSS = ''
    + '.mail-card .mail-head{display:flex;align-items:center;gap:10px;}'
    + '.mail-badge{display:none;font-size:12px;line-height:1;padding:5px 9px;border-radius:999px;background:#182522;color:#EEF4F1;}'
    + '.mail-badge.on{display:inline-block;}'
    + '.mail-recent{margin:10px 0 12px;display:flex;flex-direction:column;}'
    + '.mail-hint{color:var(--text-secondary,#69766F);font-size:13px;line-height:1.9;margin:2px 0;}'
    + '.mail-line{display:flex;align-items:baseline;gap:8px;padding:8px 4px;border-bottom:1px solid var(--border,#E6EDE8);font-size:13px;cursor:pointer;}'
    + '.mail-line:last-child{border-bottom:0;}'
    + '.mail-line:hover{background:var(--hover,rgba(0,0,0,.04));}'
    + '.mail-line .dot{width:6px;height:6px;border-radius:50%;background:#2F7D63;flex:none;align-self:center;}'
    + '.mail-line.read .dot{background:transparent;}'
    + '.mail-line .who{font-weight:600;flex:none;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '.mail-line .sub{color:var(--text-secondary,#69766F);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '.mail-line .at{color:var(--text-secondary,#69766F);font-size:12px;flex:none;}'
    + '.mail-foot{display:flex;gap:10px;flex-wrap:wrap;}'
    + '.mail-sheet{position:fixed;inset:0;z-index:1200;background:var(--bg,#F8FAF8);display:flex;flex-direction:column;transform:translateY(16px);opacity:0;pointer-events:none;transition:transform .24s cubic-bezier(.22,.7,.3,1),opacity .24s ease;}'
    + '.mail-sheet.on{transform:none;opacity:1;pointer-events:auto;}'
    + '.mail-top{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border,#E6EDE8);background:var(--card,#fff);}'
    + '.mail-top .t{font-weight:700;font-size:16px;flex:1;color:var(--text,#182522);}'
    + '.mail-tabs{display:flex;gap:8px;padding:12px 16px 0;}'
    + '.mail-tabs button{background:transparent;border:1px solid var(--border,#E6EDE8);color:var(--text-secondary,#69766F);border-radius:999px;padding:6px 14px;font-size:13px;cursor:pointer;}'
    + '.mail-tabs button.on{background:#182522;border-color:#182522;color:#EEF4F1;}'
    + '.mail-body{flex:1;overflow:auto;padding:12px 16px 32px;}'
    + '.mail-item{display:flex;gap:10px;padding:12px;border:1px solid var(--border,#E6EDE8);border-radius:12px;background:var(--card,#fff);margin-bottom:8px;cursor:pointer;animation:mailIn .26s ease both;}'
    + '.mail-item.unread .from::before{content:\'\';display:inline-block;width:6px;height:6px;border-radius:50%;background:#2F7D63;margin-right:6px;vertical-align:middle;}'
    + '.mail-item .top{display:flex;gap:8px;align-items:baseline;}'
    + '.mail-item .from{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '.mail-item .time{margin-left:auto;font-size:12px;color:var(--text-secondary,#69766F);flex:none;}'
    + '.mail-item .subject{font-size:13px;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '.mail-item .prev{font-size:12px;color:var(--text-secondary,#69766F);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '@keyframes mailIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}'
    + '.mail-pane{background:var(--card,#fff);border:1px solid var(--border,#E6EDE8);border-radius:14px;padding:16px;animation:mailIn .24s ease both;}'
    + '.mail-view h4{margin:0 0 6px;font-size:17px;color:var(--text,#182522);}'
    + '.mail-view .meta{font-size:12px;color:var(--text-secondary,#69766F);line-height:1.9;margin-bottom:12px;}'
    + '.mail-view .text{font-size:14px;line-height:1.95;white-space:pre-wrap;word-break:break-word;color:var(--text,#182522);}'
    + '.mail-form{display:flex;flex-direction:column;gap:10px;}'
    + '.mail-form label{font-size:12px;color:var(--text-secondary,#69766F);}'
    + '.mail-form input,.mail-form textarea{width:100%;box-sizing:border-box;border:1px solid var(--border,#E6EDE8);border-radius:10px;background:var(--card,#fff);color:var(--text,#182522);padding:10px 12px;font-size:14px;font-family:inherit;}'
    + '.mail-form textarea{min-height:220px;resize:vertical;line-height:1.8;}'
    + '.mail-form .row{display:flex;gap:10px;align-items:center;}'
    + '.mail-form .count{font-size:12px;color:var(--text-secondary,#69766F);margin-right:auto;}'
    + '.mail-form .err{font-size:12px;color:#B4232A;min-height:16px;}'
    + '.mail-empty{padding:28px 8px;text-align:center;color:var(--text-secondary,#69766F);font-size:13px;line-height:1.9;}'
    + '.mail-skel{box-sizing:border-box;display:flex;flex-direction:column;gap:7px;padding:12px;height:84px;border:1px solid var(--border,#E6EDE8);border-radius:12px;background:var(--card,#fff);margin-bottom:8px;}'
    + '.mail-skel i{display:block;border-radius:4px;background:linear-gradient(90deg,#EEF2EF,#F6F9F7,#EEF2EF);background-size:200% 100%;animation:mailSk 1.1s linear infinite;}'
    + '.mail-skel .sk-top{width:42%;height:14px;}'
    + '.mail-skel .sk-sub{width:100%;height:12px;}'
    + '.mail-skel .sk-prev{width:64%;height:10px;}'
    + '@keyframes mailSk{from{background-position:200% 0;}to{background-position:-60% 0;}}'
    + 'body.mail-open{overflow:hidden;}'
    + '.mail-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border,#E6EDE8);background:var(--card,#fff);color:var(--text,#182522);border-radius:10px;padding:9px 14px;font-size:14px;cursor:pointer;}'
    + '.mail-btn.primary{background:#182522;border-color:#182522;color:#EEF4F1;}'
    + '.mail-btn:active{transform:scale(.98);}'
    + '.mail-btn[disabled]{opacity:.6;cursor:default;}';

  var CARD = '<div class="card mail-card" id="mailCard" style="margin-top:14px;">'
    + '<div class="mail-head"><h3 style="margin:0;">站内邮件</h3><span class="mail-badge" id="mailBadge"></span></div>'
    + '<div class="mail-recent" id="mailRecent"><div class="mail-skel"><i class="sk-top"></i><i class="sk-sub"></i><i class="sk-prev"></i></div></div>'
    + '<div class="mail-foot"><button class="mail-btn primary" type="button" id="mailOpen">打开邮箱</button>'
    + '<button class="mail-btn" type="button" id="mailWrite">写邮件</button></div>'
    + '</div>';

  var SHEET = '<div class="mail-sheet" id="mailSheet" aria-hidden="true">'
    + '<div class="mail-top"><button class="mail-btn" type="button" id="mailBack">返回</button>'
    + '<div class="t" id="mailSheetTitle">收件箱</div>'
    + '<button class="mail-btn" type="button" id="mailNew">写邮件</button></div>'
    + '<div class="mail-tabs" id="mailTabs"><button type="button" data-box="inbox" class="on">收件箱</button>'
    + '<button type="button" data-box="sent">已发送</button></div>'
    + '<div class="mail-body" id="mailBody"></div></div>';

  function token() { try { return localStorage.getItem('tst_token') || ''; } catch (e) { return ''; } }

  function api(path, opt) {
    opt = opt || {};
    var h = { Authorization: 'Bearer ' + token() };
    if (opt.body) h['Content-Type'] = 'application/json';
    return fetch('/api/mail/' + path, {
      method: opt.method || 'GET',
      headers: h,
      body: opt.body ? JSON.stringify(opt.body) : undefined,
      cache: 'no-store'
    }).then(function (r) {
      return r.json().then(function (j) { j._status = r.status; return j; }, function () {
        return { ok: false, error: 'bad_json', _status: r.status };
      });
    });
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function when(ts) {
    var d = new Date((ts || 0) * 1000), now = new Date();
    if (d.toDateString() === now.toDateString()) return pad(d.getHours()) + ':' + pad(d.getMinutes());
    return (d.getMonth() + 1) + '-' + d.getDate();
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function $(id) { return document.getElementById(id); }

  var box = 'inbox';
  var mode = 'list';
  var cache = { inbox: null, sent: null };
  var sheet, bodyEl, tabs, badge, recent, titleEl;

  function setBadge(n) {
    if (!badge) return;
    if (n > 0) { badge.textContent = n + ' 封未读'; badge.className = 'mail-badge on'; }
    else { badge.textContent = ''; badge.className = 'mail-badge'; }
  }

  function renderRecent(items) {
    if (!recent) return;
    if (!token()) {
      recent.innerHTML = '<p class="mail-hint">登录后读取站内邮件。</p>';
      return;
    }
    if (!items || !items.length) {
      recent.innerHTML = '<p class="mail-hint">收件箱目前没有邮件。</p>';
      return;
    }
    var html = '', i, m;
    for (i = 0; i < items.length && i < 3; i++) {
      m = items[i];
      html += '<div class="mail-line ' + (m.read ? 'read' : '') + '" data-id="' + m.id + '">'
        + '<span class="dot"></span><span class="who">' + esc(m.from) + '</span>'
        + '<span class="sub">' + esc(m.subject) + '</span><span class="at">' + when(m.at) + '</span></div>';
    }
    recent.innerHTML = html;
    Array.prototype.forEach.call(recent.querySelectorAll('.mail-line'), function (el) {
      el.addEventListener('click', function () { openSheet('inbox'); openMail(parseInt(el.getAttribute('data-id'), 10), 'inbox'); });
    });
  }

  function loadSummary() {
    if (!token()) { setBadge(0); renderRecent(null); return; }
    api('unread').then(function (j) { setBadge(j.ok ? (j.unread || 0) : 0); })
      .catch(function () { setBadge(0); });
    api('list?box=inbox&limit=3').then(function (j) { renderRecent(j.ok ? j.items : []); })
      .catch(function () { renderRecent([]); });
  }

  function sketch(n) {
    var h = '', i;
    for (i = 0; i < n; i++) h += '<div class="mail-skel"><i class="sk-top"></i><i class="sk-sub"></i><i class="sk-prev"></i></div>';
    return h;
  }

  function retryBlock(msg) {
    bodyEl.innerHTML = '<div class="mail-empty">' + msg
      + '<br><br><button class="mail-btn" type="button" id="mailRetry">重试</button></div>';
    var b = $('mailRetry');
    if (b) b.addEventListener('click', loadList);
  }

  function renderList(items) {
    if (!items.length) {
      bodyEl.innerHTML = '<div class="mail-empty">' + (box === 'inbox'
        ? '收件箱没有邮件。'
        : '没有已发送邮件。') + '</div>';
      return;
    }
    var html = '', i, m, who;
    for (i = 0; i < items.length; i++) {
      m = items[i];
      who = box === 'inbox' ? m.from : ('发给 ' + m.to);
      html += '<div class="mail-item ' + (m.read ? '' : 'unread') + '" data-id="' + m.id + '">'
        + '<div style="flex:1;min-width:0;"><div class="top"><span class="from">' + esc(who)
        + '</span><span class="time">' + when(m.at) + '</span></div>'
        + '<div class="subject">' + esc(m.subject) + '</div>'
        + '<div class="prev">' + esc(m.preview) + '</div></div></div>';
    }
    bodyEl.innerHTML = html;
    Array.prototype.forEach.call(bodyEl.querySelectorAll('.mail-item'), function (el) {
      el.addEventListener('click', function () { openMail(parseInt(el.getAttribute('data-id'), 10), box); });
    });
  }

  function loadList() {
    mode = 'list';
    chrome();
    if (!token()) { bodyEl.innerHTML = '<div class="mail-empty">邮件需登录后读取。</div>'; return; }
    if (navigator.onLine === false) {
      retryBlock('当前离线，邮件需联网读取。');
      return;
    }
    if (cache[box]) renderList(cache[box]); else bodyEl.innerHTML = sketch(4);
    api('list?box=' + box + '&limit=30').then(function (j) {
      if (mode !== 'list') return;
      if (!j.ok) {
        retryBlock('邮件列表读取失败（HTTP ' + (j._status || 0) + '，' + esc(j.error || '未知') + '）。');
        return;
      }
      cache[box] = j.items || [];
      renderList(cache[box]);
    }).catch(function () {
      if (mode !== 'list') return;
      retryBlock('请求未完成，可能网络中断。');
    });
  }

  function openMail(id, fromBox) {
    if (!id) return;
    mode = 'view';
    chrome();
    bodyEl.innerHTML = sketch(2);
    api('item?id=' + id).then(function (j) {
      if (mode !== 'view') return;
      if (!j.ok) {
        bodyEl.innerHTML = '<div class="mail-empty">这封邮件打不开（' + esc(j.error || ('HTTP ' + (j._status || 0))) + '）。</div>';
        return;
      }
      var m = j.mail;
      titleEl.textContent = '邮件正文';
      bodyEl.innerHTML = '<div class="mail-pane"><div class="mail-view"><h4>' + esc(m.subject) + '</h4>'
        + '<div class="meta">发件人 ' + esc(m.from) + '<br>收件人 ' + esc(m.to) + '<br>'
        + when(m.at) + (m.box === 'sent' ? ' · 已发送' : '') + '</div>'
        + '<div class="text">' + esc(m.body) + '</div>'
        + '<div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">'
        + '<button class="mail-btn" type="button" id="mailReply">回复</button>'
        + '<button class="mail-btn" type="button" id="mailDel">删除</button>'
        + '<button class="mail-btn" type="button" id="mailListBack">返回列表</button>'
        + '</div></div></div>';
      var back = $('mailListBack');
      if (back) back.addEventListener('click', function () { openBox(fromBox); });
      var del = $('mailDel');
      if (del) del.addEventListener('click', function () {
        if (!confirm('删除后这封邮件从当前分箱移除，对方分箱不受影响。')) return;
        del.disabled = true;
        api('del', { method: 'POST', body: { id: id, box: fromBox } }).then(function (r) {
          if (!r.ok) { alert('删除未成功（' + (r.error || ('HTTP ' + (r._status || 0))) + '）。'); del.disabled = false; return; }
          cache.inbox = null; cache.sent = null;
          openBox(fromBox); loadSummary();
        }).catch(function () { del.disabled = false; alert('请求未完成，可能网络中断。'); });
      });
      var rep = $('mailReply');
      if (rep) rep.addEventListener('click', function () {
        var to = m.box === 'inbox' ? m.from : m.to;
        openCompose(to, m.subject.indexOf('Re:') === 0 ? m.subject : 'Re: ' + m.subject);
      });
      if (fromBox === 'inbox') loadSummary();
    }).catch(function () {
      if (mode !== 'view') return;
      bodyEl.innerHTML = '<div class="mail-empty">请求未完成，可能网络中断。</div>';
    });
  }

  function openCompose(to, subject) {
    mode = 'compose';
    chrome();
    titleEl.textContent = '写邮件';
    bodyEl.innerHTML = '<form class="mail-form" id="mailForm">'
      + '<div><label for="mfTo">收件人（站内昵称）</label><input id="mfTo" maxlength="32" autocomplete="off"></div>'
      + '<div><label for="mfSub">主题</label><input id="mfSub" maxlength="80" autocomplete="off"></div>'
      + '<div><label for="mfBody">正文</label><textarea id="mfBody" maxlength="8000"></textarea></div>'
      + '<div class="err" id="mfErr"></div>'
      + '<div class="row"><span class="count" id="mfCount">0 / 8000</span>'
      + '<button class="mail-btn" type="button" id="mfCancel">取消</button>'
      + '<button class="mail-btn primary" type="submit" id="mfSend">发送</button></div></form>';
    var form = $('mailForm'), ta = $('mfBody'), cnt = $('mfCount'), err = $('mfErr');
    if (to) $('mfTo').value = to;
    if (subject) $('mfSub').value = subject;
    ta.addEventListener('input', function () { cnt.textContent = ta.value.length + ' / 8000'; });
    $('mfCancel').addEventListener('click', function () { openBox(box); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var toV = $('mfTo').value.trim(), subV = $('mfSub').value.trim(), bodyV = ta.value.trim();
      if (!toV) { err.textContent = '填写收件人昵称。'; return; }
      if (!subV) { err.textContent = '填写主题，收件人据此判断来意。'; return; }
      if (!bodyV) { err.textContent = '正文为空。'; return; }
      err.textContent = '';
      var btn = $('mfSend');
      btn.disabled = true; btn.textContent = '发送中…';
      api('send', { method: 'POST', body: { to: toV, subject: subV, body: bodyV } }).then(function (j) {
        if (!j.ok) {
          err.textContent = j.message || ('发送失败（' + (j.error || ('HTTP ' + (j._status || 0))) + '）。');
          btn.disabled = false; btn.textContent = '发送';
          return;
        }
        cache.inbox = null; cache.sent = null;
        openBox('sent'); loadSummary();
        titleEl.textContent = '已发送';
      }).catch(function () {
        err.textContent = '请求未完成，可能网络中断。内容仍在，可直接重试。';
        btn.disabled = false; btn.textContent = '发送';
      });
    });
  }

  function openBox(b) {
    box = b === 'sent' ? 'sent' : 'inbox';
    mode = 'list';
    titleEl.textContent = box === 'sent' ? '已发送' : '收件箱';
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (x) {
      x.className = x.getAttribute('data-box') === box ? 'on' : '';
    });
    loadList();
  }

  function chrome() {
    var t = $('mailTabs'), n = $('mailNew');
    if (t) t.style.display = mode === 'list' ? 'flex' : 'none';
    if (n) n.style.display = mode === 'list' ? '' : 'none';
  }

  function openSheet(b) {
    sheet.classList.add('on');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mail-open');
    openBox(b || 'inbox');
  }

  function closeSheet() {
    sheet.classList.remove('on');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mail-open');
    loadSummary();
  }

  function bind() {
    sheet = $('mailSheet'); bodyEl = $('mailBody'); tabs = $('mailTabs');
    badge = $('mailBadge'); recent = $('mailRecent'); titleEl = $('mailSheetTitle');
    if (!sheet) return false;
    $('mailOpen').addEventListener('click', function () {
      if (!token()) { location.href = '/login?next=/profile'; return; }
      openSheet('inbox');
    });
    $('mailWrite').addEventListener('click', function () {
      if (!token()) { location.href = '/login?next=/profile'; return; }
      openSheet('inbox'); openCompose('', '');
    });
    $('mailBack').addEventListener('click', closeSheet);
    $('mailNew').addEventListener('click', function () { openCompose('', ''); });
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (x) {
      x.addEventListener('click', function () { openBox(x.getAttribute('data-box')); });
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('on')) closeSheet();
    });
    window.addEventListener('online', function () { if (sheet.classList.contains('on')) loadList(); });
    return true;
  }

  function mount() {
    var profile = document.getElementById('profile');
    if (!profile) return false;
    if (document.getElementById('mailCard')) return true;
    var st = document.getElementById('tstMailStyle');
    if (!st) {
      st = document.createElement('style');
      st.id = 'tstMailStyle';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var grid = profile.querySelector('.pf-grid');
    var card = document.createElement('div');
    card.innerHTML = CARD;
    var node = card.firstChild;
    if (grid && grid.parentNode) grid.parentNode.insertBefore(node, grid.nextSibling);
    else profile.appendChild(node);

    var wrap = document.createElement('div');
    wrap.innerHTML = SHEET;
    document.body.appendChild(wrap.firstChild);

    return bind();
  }

  function start() {
    if (!mount()) return;
    loadSummary();
    setInterval(function () { if (!sheet.classList.contains('on')) loadSummary(); }, 60000);
    var mo = new MutationObserver(function () {
      if (!document.getElementById('mailCard')) mount();
    });
    mo.observe(document.getElementById('profile'), { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
