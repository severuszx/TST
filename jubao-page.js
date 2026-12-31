/* 违规举报页：站内提交；举报进入管理后台队列，需登录官网账号 */
(function () {
  'use strict';
  var TITLE = '违规举报 - The Slow Tide';
  var KINDS = ['破坏建筑', '刷屏辱骂', '指令违规', '冒充管理员', '树洞违规', '其他'];
  var inited = false;
  var sending = false;

  function token() {
    try { return localStorage.getItem('tst_token') || ''; } catch (e) { return ''; }
  }

  var CSS = ''
    + '#jubao .jb-field{margin:0 0 14px}'
    + '#jubao .jb-field label{display:block;font-size:13px;color:var(--text-secondary);margin:0 0 6px}'
    + '#jubao .jb-field input[type=text],#jubao .jb-field select,#jubao .jb-field textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text)}'
    + '#jubao .jb-field textarea{min-height:120px;resize:vertical;line-height:1.7}'
    + '#jubao .jb-hint{font-size:12.5px;color:var(--text-secondary);line-height:1.8;margin:6px 0 0}'
    + '#jubao .jb-msg{font-size:13px;margin:12px 0 0;min-height:20px;line-height:1.7}'
    + '#jubao .jb-msg.bad{color:#B23A2E}'
    + '#jubao .jb-msg.ok{color:#3F6F52}'
    + '#jubao .jb-empty{font-size:13.5px;color:var(--text-secondary);line-height:1.9}'
    + '#jubao .jb-rules{margin:0;padding:0;list-style:none}'
    + '#jubao .jb-rules li{font-size:13.5px;line-height:1.9;color:var(--text-secondary);padding:8px 0;border-bottom:1px solid var(--border)}'
    + '#jubao .jb-rules li:last-child{border-bottom:0}'
    + '#jubao .jb-rules b{color:var(--text);font-weight:600;margin-right:6px}'
    + '#jubao .btn[disabled]{opacity:.55;cursor:default}';

  function shell() {
    var sec = document.getElementById('jubao');
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'jubao';
      sec.className = 'page';
      var fb = document.getElementById('feedback');
      var anchor = fb || document.getElementById('servers') || document.getElementById('event');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else document.body.appendChild(sec);
    }
    if (sec.getAttribute('data-built') === '1') return sec;
    sec.setAttribute('data-built', '1');
    sec.innerHTML = ''
      + '<style>' + CSS + '</style>'
      + '<div class="container">'
      + '<div class="section-title">违规举报</div>'
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:14px;line-height:1.9;color:var(--text-secondary);">举报服务器内的建筑破坏、辱骂刷屏、违规使用指令、冒充管理员与树洞违规。提交需要登录官网账号；提交后，系统附带被举报玩家最近 30 条聊天记录一并交给管理员。</p></div>'
      + '<div id="jbBody"></div>'
      + '<div class="card" style="margin-top:14px">'
      + '<div style="font-size:15px;font-weight:600;color:var(--text);margin:0 0 4px">受理说明</div>'
      + '<ul class="jb-rules">'
      + '<li><b>处理时限</b>举报进入管理后台队列，48 小时内给出结论。</li>'
      + '<li><b>重复举报</b>同一事件多次提交只保留第一条，重复提交不会加快处理。</li>'
      + '<li><b>证据</b>说明中写明发生时间、所在位置与具体行为；涉及建筑破坏时写出坐标。</li>'
      + '<li><b>处罚异议</b>对被处罚有异议时走「封禁申诉」，不从本页提交。</li>'
      + '</ul>'
      + '</div>'
      + '</div>';
    return sec;
  }

  function needLogin(box) {
    box.innerHTML = '<div class="card"><div class="jb-empty">提交举报需要登录官网账号。登录后可填写举报对象与说明；未登录时提交不会进入举报队列。<br><br>'
      + '<a class="btn btn-primary" href="/login" style="text-decoration:none;display:inline-block">去登录</a></div></div>';
  }

  function form() {
    var box = document.getElementById('jbBody');
    if (!box) return;
    if (!token()) { needLogin(box); return; }
    box.innerHTML = '<div class="card">'
      + '<div class="jb-field"><label for="jbTarget">举报对象</label><input id="jbTarget" type="text" maxlength="24" placeholder="玩家名，或建筑坐标，例如 128 64 -32"></div>'
      + '<div class="jb-field"><label for="jbKind">违规类型</label><select id="jbKind">'
      + KINDS.map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('')
      + '</select></div>'
      + '<div class="jb-field"><label for="jbReason">说明</label><textarea id="jbReason" maxlength="90" placeholder="写明发生时间、所在位置与具体行为；指令违规附上原话。"></textarea>'
      + '<div class="jb-hint">说明不超过 90 字，类型作为前缀一并提交。</div></div>'
      + '<button class="btn btn-primary" type="button" id="jbSend">提交举报</button>'
      + '<div class="jb-msg" id="jbMsg"></div>'
      + '</div>';

    var msg = document.getElementById('jbMsg');
    function say(t, kind) {
      msg.className = 'jb-msg' + (kind ? ' ' + kind : '');
      msg.textContent = t || '';
    }
    function send() {
      if (sending) return;
      var target = (document.getElementById('jbTarget').value || '').trim();
      var reason = (document.getElementById('jbReason').value || '').trim();
      var kind = document.getElementById('jbKind').value || KINDS[0];
      if (!target) { say('请填写玩家名或建筑坐标。', 'bad'); document.getElementById('jbTarget').focus(); return; }
      if (reason.length < 4) { say('说明至少写一句，需包含发生时间与具体行为。', 'bad'); document.getElementById('jbReason').focus(); return; }
      var tk = token();
      if (!tk) { say('登录状态已失效，请重新登录后提交。', 'bad'); return; }
      var btn = document.getElementById('jbSend');
      sending = true;
      btn.disabled = true;
      btn.textContent = '提交中…';
      say('正在提交…', '');
      fetch('/api/chat/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk },
        body: JSON.stringify({ target: target, reason: '【' + kind + '】' + reason })
      }).then(function (r) { return r.json(); }).then(function (d) {
        sending = false;
        btn.disabled = false;
        btn.textContent = '提交举报';
        if (d && d.ok) {
          document.getElementById('jbTarget').value = '';
          document.getElementById('jbReason').value = '';
          say('已进入举报队列，48 小时内给出结论。', 'ok');
          return;
        }
        var err = (d && d.error) || '';
        if (err === 'login_required') say('登录状态已失效，请重新登录后提交。', 'bad');
        else if (err === 'need_target') say('请填写玩家名或建筑坐标。', 'bad');
        else if (err === 'no_db' || err === 'db_error') say('举报未保存：服务端存储不可用。稍后重试，或加 QQ 群 833470853 联系管理员。', 'bad');
        else if (err === 'bad_json') say('提交内容格式错误，刷新页面后重新填写。', 'bad');
        else say('提交失败：服务端返回「' + (err || '未知错误') + '」。稍后重试或加 QQ 群 833470853 联系管理员。', 'bad');
      }).catch(function () {
        sending = false;
        btn.disabled = false;
        btn.textContent = '提交举报';
        say('未连接到服务器，举报未提交。检查网络后重试。', 'bad');
      });
    }
    document.getElementById('jbSend').addEventListener('click', send);
    document.getElementById('jbReason').addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); }
    });
  }

  function wrap() {
    if (window.__jbWrapped) return;
    var orig = window.switchPage;
    if (typeof orig !== 'function') return;
    window.__jbWrapped = true;
    window.switchPage = function (pid) {
      var r = orig.apply(this, arguments);
      var sec = document.getElementById('jubao');
      if (pid === 'jubao') {
        if (!sec) sec = shell();
        if (!inited) { inited = true; form(); }
        else if (!document.querySelector('#jbBody .card') && token()) form();
        if (sec) sec.classList.add('active');
        document.title = TITLE;
        try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
      } else if (sec) {
        sec.classList.remove('active');
      }
      document.querySelectorAll('[data-nav="jubao"]').forEach(function (nb) { nb.classList.toggle('active', pid === 'jubao'); });
      return r;
    };
  }

  function navBtn() {
    var b = document.createElement('button');
    b.className = 'nav-link';
    b.type = 'button';
    b.setAttribute('data-nav', 'jubao');
    b.textContent = '违规举报';
    b.addEventListener('click', function () {
      var d = document.getElementById('tstDrawer');
      if (d) d.classList.remove('open');
      var md = document.getElementById('mobileDrawer');
      if (md) md.classList.remove('open');
      if (typeof window.switchPage === 'function') window.switchPage('jubao');
    });
    return b;
  }

  function nav() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="jubao"]')) {
      var fb = mm.querySelector('[data-nav="feedback"]');
      var b = navBtn();
      if (fb && fb.parentNode === mm) mm.insertBefore(b, fb.nextSibling);
      else mm.appendChild(b);
    }
    var dr = document.querySelector('#tstDrawer .list');
    if (dr && !dr.querySelector('[data-nav="jubao"]')) dr.appendChild(navBtn());
    var md = document.querySelector('#mobileDrawer .drawer-list');
    if (md && !md.querySelector('[data-nav="jubao"]')) md.appendChild(navBtn());
  }

  function entryLinks() {
    try {
      var fb = document.querySelector('a.feedback-btn[href="?p=feedback"]');
      if (fb && fb.parentNode && !fb.parentNode.querySelector('a.feedback-btn[href="?p=jubao"]')) {
        var top = document.createElement('a');
        top.className = 'feedback-btn';
        top.href = '?p=jubao';
        top.textContent = '举报';
        top.setAttribute('data-top-jubao', '1');
        fb.parentNode.insertBefore(top, fb.nextSibling);
      }
      var fl = document.querySelectorAll('.footer-links a[href="?p=feedback"]');
      for (var i = 0; i < fl.length; i++) {
        var a = fl[i];
        if ((a.textContent || '').indexOf('问题反馈') < 0) continue;
        var li = a.parentNode;
        if (!li || !li.parentNode || li.parentNode.querySelector('a[href="?p=jubao"]')) continue;
        var n = document.createElement('li');
        n.innerHTML = '<a href="?p=jubao">违规举报</a>';
        li.parentNode.insertBefore(n, li.nextSibling);
      }
    } catch (e) {}
  }

  function deepLink() {
    var h = (location.hash || '').replace(/^#/, '');
    var q = '';
    try { q = new URLSearchParams(location.search).get('p') || ''; } catch (e) {}
    if (q === 'jubao' || h === 'jubao') {
      if (typeof window.switchPage === 'function') window.switchPage('jubao');
    }
  }

  function boot() {
    try { shell(); nav(); wrap(); entryLinks(); deepLink(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () {
    boot();
    setTimeout(function () { try { nav(); entryLinks(); } catch (e) {} }, 1200);
  });
  document.addEventListener('click', function () { setTimeout(nav, 400); }, true);
})();
