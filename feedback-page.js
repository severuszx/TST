/* 反馈页：站内提交、我的反馈、公开结果；发布需登录官网账号 */
(function () {
  'use strict';
  var TITLE = '反馈 - The Slow Tide';
  var KINDS = ['问题反馈', '功能建议', '内容纠错', '申诉', '其他'];
  var ST = { pending: ['待处理', ''], reviewing: ['处理中', 'st-doing'], adopted: ['已采纳', 'st-ok'], rejected: ['未采纳', 'st-no'], done: ['已完成', 'st-ok'] };
  var MAIL = { sent: '邮件已发送', no_key: '邮件服务未配置，未发送', no_mail_addr: '账号未填邮箱，未发送', fail: '邮件发送失败', pending: '待发送', skipped: '未发送' };
  var inited = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function token() {
    try { return localStorage.getItem('tst_token') || ''; } catch (e) { return ''; }
  }
  function when(sec) {
    var n = Number(sec || 0);
    if (!n) return '-';
    var d = new Date(n * 1000);
    function p(x) { return x < 10 ? '0' + x : '' + x; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  var CSS = ''
    + '#feedback .fb-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}'
    + '#feedback .fb-tabs button{font:inherit;font-size:13px;padding:6px 14px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer}'
    + '#feedback .fb-tabs button.on{background:var(--text);color:var(--card);border-color:var(--text)}'
    + '#feedback .fb-field{margin:0 0 14px}'
    + '#feedback .fb-field label{display:block;font-size:13px;color:var(--text-secondary);margin:0 0 6px}'
    + '#feedback .fb-field input[type=text],#feedback .fb-field select,#feedback .fb-field textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text)}'
    + '#feedback .fb-field textarea{min-height:120px;resize:vertical;line-height:1.7}'
    + '#feedback .fb-row{display:flex;gap:12px;flex-wrap:wrap}'
    + '#feedback .fb-row .fb-field{flex:1;min-width:180px}'
    + '#feedback .fb-hint{font-size:12.5px;color:var(--text-secondary);line-height:1.8;margin:6px 0 0}'
    + '#feedback .fb-msg{font-size:13px;margin:10px 0 0;min-height:20px;line-height:1.7}'
    + '#feedback .fb-msg.bad{color:#B23A2E}'
    + '#feedback .fb-item{border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin:0 0 12px;background:var(--card)}'
    + '#feedback .fb-item h4{margin:0 0 6px;font-size:15px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    + '#feedback .fb-item .meta{font-size:12.5px;color:var(--text-secondary);margin:0 0 8px}'
    + '#feedback .fb-item p.body{margin:0 0 8px;font-size:14px;line-height:1.8;white-space:pre-wrap}'
    + '#feedback .fb-item .reply{font-size:13px;line-height:1.8;padding:10px 12px;border-radius:10px;background:var(--hover,rgba(24,37,34,.04))}'
    + '#feedback .fb-tag{font-size:11.5px;padding:2px 8px;border-radius:999px;border:1px solid var(--border);color:var(--text-secondary);font-weight:400}'
    + '#feedback .fb-tag.st-ok{border-color:#3F6F52;color:#3F6F52}'
    + '#feedback .fb-tag.st-no{border-color:#8E5B52;color:#8E5B52}'
    + '#feedback .fb-tag.st-doing{border-color:#6B6A3E;color:#6B6A3F}'
    + '#feedback .fb-empty{font-size:13.5px;color:var(--text-secondary);line-height:1.9}';

  function shell() {
    var sec = document.getElementById('feedback');
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'feedback';
      sec.className = 'page';
      var anchor = document.getElementById('servers') || document.getElementById('event');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else document.body.appendChild(sec);
    }
    if (sec.getAttribute('data-built') === '1') return sec;
    sec.setAttribute('data-built', '1');
    sec.innerHTML = ''
      + '<style>' + CSS + '</style>'
      + '<div class="container">'
      + '<div class="section-title">反馈</div>'
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:14px;line-height:1.9;color:var(--text-secondary);">提交问题、建议、内容纠错与申诉均在本页完成。发布反馈需要登录官网账号；处理结果发送到账号绑定的邮箱，同时保留在本页「我的反馈」中。</p></div>'
      + '<div class="fb-tabs" id="fbTabs">'
      + '<button type="button" data-tab="write" class="on">提交反馈</button>'
      + '<button type="button" data-tab="mine">我的反馈</button>'
      + '<button type="button" data-tab="open">公开结果</button>'
      + '</div>'
      + '<div id="fbWrite"></div>'
      + '<div id="fbMine" style="display:none"></div>'
      + '<div id="fbOpen" style="display:none"></div>'
      + '</div>';
    sec.querySelector('#fbTabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tab]');
      if (!b) return;
      var t = b.getAttribute('data-tab');
      sec.querySelectorAll('#fbTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      sec.querySelector('#fbWrite').style.display = t === 'write' ? '' : 'none';
      sec.querySelector('#fbMine').style.display = t === 'mine' ? '' : 'none';
      sec.querySelector('#fbOpen').style.display = t === 'open' ? '' : 'none';
      if (t === 'mine') loadMine();
      if (t === 'open') loadOpen();
    });
    return sec;
  }

  function needLogin(box) {
    box.innerHTML = '<div class="card"><div class="fb-empty">发布反馈需要登录官网账号。登录后可提交问题与建议，并在「我的反馈」查看处理进度与结果。<br><br>'
      + '<a class="btn btn-primary" href="/login" style="text-decoration:none;display:inline-block">去登录</a></div></div>';
  }

  function form() {
    var box = document.getElementById('fbWrite');
    if (!box) return;
    if (!token()) { needLogin(box); return; }
    box.innerHTML = '<div class="card">'
      + '<div class="fb-row">'
      + '<div class="fb-field"><label for="fbKind">类型</label><select id="fbKind">'
      + KINDS.map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('')
      + '</select></div>'
      + '<div class="fb-field"><label for="fbTitle">标题</label><input id="fbTitle" type="text" maxlength="80" placeholder="一句话说明问题或建议"></div>'
      + '</div>'
      + '<div class="fb-field"><label for="fbBody">详细描述</label><textarea id="fbBody" maxlength="1200" placeholder="写清发生时间、所在位置、客户端版本与具体现象；建议类写清使用场景与期望效果。"></textarea></div>'
      + '<div class="fb-field"><label><input type="checkbox" id="fbPub" style="width:auto;margin-right:6px">允许处理完成后公开显示（仅标题、类型与处理说明，不含邮箱）</label></div>'
      + '<div class="fb-field"><label>处理结果接收邮箱</label><div id="fbMail" class="fb-hint">正在读取账号邮箱…</div></div>'
      + '<button class="btn btn-primary" type="button" id="fbSend">提交反馈</button>'
      + '<div class="fb-msg" id="fbMsg"></div>'
      + '</div>';
    function msg(t, bad) {
      var el = document.getElementById('fbMsg');
      if (!el) return;
      el.textContent = t || '';
      el.className = 'fb-msg' + (bad ? ' bad' : '');
    }
    fetch('/api/fb?mine=1', { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var el = document.getElementById('fbMail');
        if (!el) return;
        if (d && d.ok) {
          el.textContent = d.email
            ? ('账号邮箱：' + d.email + '，处理结果发送到此地址。')
            : '账号未填写邮箱。请先在账号设置补充邮箱，否则处理结果只能在本页查看。';
        } else {
          el.textContent = '邮箱读取失败。仍可提交，处理结果可在「我的反馈」查看。';
        }
      })
      .catch(function () {
        var el = document.getElementById('fbMail');
        if (el) el.textContent = '邮箱读取失败。仍可提交，处理结果可在「我的反馈」查看。';
      });
    document.getElementById('fbSend').addEventListener('click', function () {
      var btn = this;
      var title = document.getElementById('fbTitle').value.trim();
      var body = document.getElementById('fbBody').value.trim();
      if (title.length < 2) { msg('标题至少 2 个字', true); return; }
      if (body.length < 6) { msg('描述至少 6 个字，写清时间、位置与具体现象', true); return; }
      btn.disabled = true;
      btn.textContent = '提交中…';
      msg('');
      fetch('/api/fb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
        body: JSON.stringify({
          kind: document.getElementById('fbKind').value,
          title: title,
          body: body,
          pub: document.getElementById('fbPub').checked ? 1 : 0,
          client: (navigator.userAgent || '').slice(0, 40)
        })
      }).then(function (r) { return r.json(); }).then(function (d) {
        btn.disabled = false;
        btn.textContent = '提交反馈';
        if (d && d.ok) {
          document.getElementById('fbTitle').value = '';
          document.getElementById('fbBody').value = '';
          document.getElementById('fbPub').checked = false;
          msg('已提交，编号 #' + d.id + '。处理结果发送到账号邮箱，同时在「我的反馈」中显示。');
          loadMine();
        } else if (d && d.error === 'login_required') {
          msg('登录已过期，请重新登录后再提交。', true);
        } else {
          msg((d && d.msg) || '提交失败，稍后重试。', true);
        }
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = '提交反馈';
        msg('提交没有送达服务器，检查网络后重试；已填写的内容仍保留在输入框。', true);
      });
    });
  }

  function item(r, pub) {
    var s = ST[r.status] || [r.status, ''];
    return '<div class="fb-item">'
      + '<h4>' + esc(r.title) + '<span class="fb-tag ' + s[1] + '">' + s[0] + '</span></h4>'
      + '<p class="meta">#' + r.id + ' · ' + esc(r.kind) + ' · ' + (pub ? esc(r.nick || '玩家') + ' · ' : '') + when(r.created) + (r.updated && r.updated !== r.created ? ' · 更新于 ' + when(r.updated) : '') + '</p>'
      + '<p class="body">' + esc(r.body) + '</p>'
      + (r.reply ? '<div class="reply">处理说明：' + esc(r.reply) + '</div>' : '')
      + (pub || !r.mail ? '' : '<p class="meta" style="margin:8px 0 0">通知邮件：' + esc(MAIL[r.mail] || r.mail) + '</p>')
      + '</div>';
  }

  function loadMine() {
    var box = document.getElementById('fbMine');
    if (!box) return;
    if (!token()) { needLogin(box); return; }
    box.innerHTML = '<div class="card"><div class="fb-empty">正在读取…</div></div>';
    fetch('/api/fb?mine=1', { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) {
          box.innerHTML = '<div class="card"><div class="fb-empty">'
            + (d && d.error === 'login_required' ? '登录已过期，请重新登录后查看。' : '读取失败，稍后重试。')
            + '</div></div>';
          return;
        }
        if (!d.list.length) {
          box.innerHTML = '<div class="card"><div class="fb-empty">还没有提交过反馈。在「提交反馈」填写后可在此查看处理进度。</div></div>';
          return;
        }
        box.innerHTML = d.list.map(function (r) { return item(r, false); }).join('');
      })
      .catch(function () {
        box.innerHTML = '<div class="card"><div class="fb-empty">读取没有送达服务器，检查网络后重试。</div></div>';
      });
  }

  function loadOpen() {
    var box = document.getElementById('fbOpen');
    if (!box) return;
    box.innerHTML = '<div class="card"><div class="fb-empty">正在读取…</div></div>';
    fetch('/api/fb?list=1', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.list) {
          box.innerHTML = '<div class="card"><div class="fb-empty">读取失败，稍后重试。</div></div>';
          return;
        }
        if (!d.list.length) {
          box.innerHTML = '<div class="card"><div class="fb-empty">暂无公开的处理结果。提交时勾选公开，且被采纳或处理完成后，会显示在此。</div></div>';
          return;
        }
        box.innerHTML = d.list.map(function (r) { return item(r, true); }).join('');
      })
      .catch(function () {
        box.innerHTML = '<div class="card"><div class="fb-empty">读取没有送达服务器，检查网络后重试。</div></div>';
      });
  }

  function wrap() {
    if (window.__fbWrapped) return;
    var orig = window.switchPage;
    if (typeof orig !== 'function') return;
    window.__fbWrapped = true;
    window.switchPage = function (pid) {
      var r = orig.apply(this, arguments);
      var sec = document.getElementById('feedback');
      if (sec) {
        if (pid === 'feedback') {
          sec.classList.add('active');
          document.title = TITLE;
          window.scrollTo({ top: 0, behavior: 'auto' });
          if (!inited) { inited = true; form(); }
          else if (!document.querySelector('#fbWrite .card')) form();
        } else {
          sec.classList.remove('active');
        }
      }
      document.querySelectorAll('[data-nav="feedback"]').forEach(function (nb) { nb.classList.toggle('active', pid === 'feedback'); });
      return r;
    };
  }

  function navBtn() {
    var b = document.createElement('button');
    b.className = 'nav-link';
    b.type = 'button';
    b.setAttribute('data-nav', 'feedback');
    b.textContent = '反馈';
    b.addEventListener('click', function () {
      var d = document.getElementById('tstDrawer');
      if (d) d.classList.remove('open');
      var md = document.getElementById('mobileDrawer');
      if (md) md.classList.remove('open');
      if (typeof window.switchPage === 'function') window.switchPage('feedback');
    });
    return b;
  }

  function nav() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="feedback"]')) {
      var anchor = mm.querySelector('[data-nav="plugins"]');
      var b = navBtn();
      if (anchor && anchor.parentNode === mm) mm.insertBefore(b, anchor.nextSibling);
      else mm.appendChild(b);
    }
    var dr = document.querySelector('#tstDrawer .list');
    if (dr && !dr.querySelector('[data-nav="feedback"]')) dr.appendChild(navBtn());
    var md = document.querySelector('#mobileDrawer .drawer-list');
    if (md && !md.querySelector('[data-nav="feedback"]')) md.appendChild(navBtn());
  }

  function relink() {
    var links = document.querySelectorAll('a[href*="theslowtidefk.pages.dev"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var h = (a.getAttribute('href') || '').replace(/\/$/, '');
      if (h !== 'https://theslowtidefk.pages.dev') continue;
      if (!/反馈|申诉|问题/.test((a.textContent || '').trim())) continue;
      a.setAttribute('href', '/?p=feedback');
      a.removeAttribute('target');
      a.removeAttribute('rel');
    }
    var hosts = document.querySelectorAll('#privacy, #rule, #shopterms');
    for (var j = 0; j < hosts.length; j++) {
      var walk = document.createTreeWalker(hosts[j], NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = walk.nextNode())) {
        if (!n.nodeValue || n.nodeValue.indexOf('theslowtidefk.pages.dev') < 0) continue;
        n.nodeValue = n.nodeValue
          .replace(/反馈中心（theslowtidefk\.pages\.dev）/g, '站内反馈页（theslowtide.pages.dev/?p=feedback）')
          .replace(/https?:\/\/theslowtidefk\.pages\.dev\/?/g, 'https://theslowtide.pages.dev/?p=feedback')
          .replace(/官网反馈站/g, '官网反馈页');
      }
    }
  }

  function deepLink() {
    var h = (location.hash || '').replace(/^#/, '');
    var q = '';
    try { q = new URLSearchParams(location.search).get('p') || ''; } catch (e) {}
    if (h === 'feedback' || q === 'feedback') {
      if (typeof window.switchPage === 'function') window.switchPage('feedback');
    }
  }

  function boot() {
    try { shell(); nav(); wrap(); deepLink(); relink(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () {
    boot(); nav();
    setTimeout(function () { try { nav(); relink(); } catch (e) {} }, 1200);
  });
  document.addEventListener('click', function () { setTimeout(nav, 400); }, true);
})();
