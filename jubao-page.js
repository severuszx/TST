/* 违规举报页：站内提交；举报进入管理后台队列，需登录官网账号 */
(function () {
  'use strict';
  var TITLE = '违规举报 - The Slow Tide';
  var KINDS = ['破坏建筑', '刷屏辱骂', '指令违规', '冒充管理员', '树洞违规', '其他'];
  var inited = false;
  var sending = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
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
    + '#jubao .btn[disabled]{opacity:.55;cursor:default}'
    + '#jubao .jb-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}'
    + '#jubao .jb-thumb{position:relative;width:92px;height:92px;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:#eef2ef}'
    + '#jubao .jb-thumb img{width:100%;height:100%;object-fit:cover;display:block}'
    + '#jubao .jb-thumb button{position:absolute;right:4px;top:4px;width:22px;height:22px;border:0;border-radius:999px;background:rgba(24,37,34,.78);color:#fff;font-size:13px;line-height:22px;text-align:center;cursor:pointer;padding:0}'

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
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:14px;line-height:1.9;color:var(--text-secondary);">举报服务器内的建筑破坏、辱骂刷屏、违规使用指令、冒充管理员与树洞违规。提交需要登录官网账号，可附最多 3 张截图；系统附带被举报玩家最近 30 条聊天记录一并交给管理员。处理结论发送到账号绑定邮箱。</p></div>'
      + '<div id="jbBody"></div>'
      + '<div class="card" style="margin-top:14px">'
      + '<div style="font-size:15px;font-weight:600;color:var(--text);margin:0 0 4px">受理说明</div>'
      + '<ul class="jb-rules">'
      + '<li><b>处理时限</b>举报进入管理后台队列，48 小时内给出结论。</li>'
      + '<li><b>重复举报</b>同一事件多次提交只保留第一条，重复提交不会加快处理。</li>'
      + '<li><b>证据</b>说明中写明发生时间、所在位置与具体行为；涉及建筑破坏时写出坐标。</li>'
      + '<li><b>处罚异议</b>对被处罚有异议时走「封禁申诉」，不通过本页提交。</li>'
      + '</ul>'
      + '</div>'
      + '</div>';
    return sec;
  }

  function needLogin(box) {
    box.innerHTML = '<div class="card"><div class="jb-empty">提交举报需要登录官网账号。登录后可填写举报对象与说明，未登录时提交不会被受理。<br><br>'
      + '<a class="btn btn-primary" href="/login" style="text-decoration:none;display:inline-block">去登录</a></div></div>';
  }

  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onerror = function () { cb(null, '读取图片失败'); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { cb(null, '不是有效的图片文件'); };
      img.onload = function () {
        var maxSide = 1600;
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var q = 0.86;
        var out = cv.toDataURL('image/jpeg', q);
        while (out.length > 1200000 && q > 0.45) {
          q -= 0.08;
          out = cv.toDataURL('image/jpeg', q);
        }
        if (out.length > 1300000) { cb(null, '图片压缩后仍超过上限，换一张分辨率更低的截图'); return; }
        cb(out, '');
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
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
      + '<div class="jb-field"><label for="jbReason">说明</label><textarea id="jbReason" maxlength="240" placeholder="写明发生时间、所在位置与具体行为；指令违规附上原话。"></textarea>'
      + '<div class="jb-hint">说明不超过 240 字，类型作为前缀一并提交。</div></div>'
      + '<div class="jb-field"><label>截图</label>'
      + '<div class="jb-thumbs" id="jbThumbs"></div>'
      + '<button class="btn btn-ghost" type="button" id="jbAdd" style="font-size:13px;padding:7px 14px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer">添加截图（0/3）</button>'
      + '<input type="file" id="jbFile" accept="image/*" multiple style="display:none">'
      + '<div class="jb-hint">最多 3 张，单张不超过 3 MB；上传前在本机压缩为 JPG。点缩略图右上角可移除。</div></div>'
      + '<button class="btn btn-primary" type="button" id="jbSend">提交举报</button>'
      + '<div class="jb-msg" id="jbMsg"></div>'
      + '</div>';

    var msg = document.getElementById('jbMsg');
    var shots = [];
    var busy = false;
    function say(t, kind) {
      msg.className = 'jb-msg' + (kind ? ' ' + kind : '');
      msg.textContent = t || '';
    }
    function paintShots() {
      var wrap = document.getElementById('jbThumbs');
      var add = document.getElementById('jbAdd');
      if (wrap) {
        wrap.innerHTML = shots.map(function (s, idx) {
          return '<div class="jb-thumb"><img alt="截图 ' + (idx + 1) + '" src="' + s + '"><button type="button" data-del="' + idx + '" aria-label="移除截图">×</button></div>';
        }).join('');
      }
      if (add) {
        add.textContent = '添加截图（' + shots.length + '/3）';
        add.disabled = shots.length >= 3 || busy;
      }
    }
    function addFiles(files) {
      if (!files || !files.length) return;
      var room = 3 - shots.length;
      if (room <= 0) { say('截图已达到 3 张上限，移除一张后再添加。', 'bad'); return; }
      var picked = Array.prototype.slice.call(files, 0, room);
      if (files.length > room) say('最多 3 张截图，已保留前 ' + room + ' 张。', 'bad');
      busy = true;
      paintShots();
      var idx = 0;
      (function next() {
        if (idx >= picked.length) { busy = false; paintShots(); if (files.length <= room) say('已添加 ' + picked.length + ' 张截图。', ''); return; }
        var f = picked[idx++];
        if (f.size > 3 * 1024 * 1024) { say('「' + f.name + '」超过 3 MB，未添加。', 'bad'); next(); return; }
        shrink(f, function (out, err) {
          if (!out) { say('「' + f.name + '」' + err + '。', 'bad'); next(); return; }
          shots.push(out);
          document.getElementById('jbThumbs').innerHTML = shots.map(function (s, i) {
            return '<div class="jb-thumb"><img alt="截图 ' + (i + 1) + '" src="' + s + '"><button type="button" data-del="' + i + '" aria-label="移除截图">×</button></div>';
          }).join('');
          next();
        });
      })();
    }
    document.getElementById('jbAdd').addEventListener('click', function () {
      if (shots.length >= 3) { say('截图已达到 3 张上限，移除一张后再添加。', 'bad'); return; }
      document.getElementById('jbFile').click();
    });
    document.getElementById('jbFile').addEventListener('change', function (e) {
      addFiles(e.target.files);
      e.target.value = '';
    });
    document.getElementById('jbThumbs').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-del]') : null;
      if (!b) return;
      shots.splice(Number(b.getAttribute('data-del')), 1);
      paintShots();
      say('已移除截图，剩余 ' + shots.length + ' 张。', '');
    });

    function send() {
      if (sending || busy) return;
      var target = (document.getElementById('jbTarget').value || '').trim();
      var detail = (document.getElementById('jbReason').value || '').trim();
      var kind = document.getElementById('jbKind').value || KINDS[0];
      if (!target) { say('请填写玩家名或建筑坐标。', 'bad'); document.getElementById('jbTarget').focus(); return; }
      if (detail.length < 4) { say('说明至少写一句，需包含发生时间与具体行为。', 'bad'); document.getElementById('jbReason').focus(); return; }
      var tk = token();
      if (!tk) { say('登录状态已失效，请重新登录后提交。', 'bad'); return; }
      var btn = document.getElementById('jbSend');
      sending = true;
      btn.disabled = true;
      btn.textContent = '提交中…';
      say(shots.length ? '正在上传举报与 ' + shots.length + ' 张截图…' : '正在提交…', '');
      fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk },
        body: JSON.stringify({ target: target, kind: kind, detail: detail, images: shots })
      }).then(function (r) { return r.json(); }).then(function (d) {
        sending = false;
        btn.disabled = false;
        btn.textContent = '提交举报';
        if (d && d.ok) {
          document.getElementById('jbTarget').value = '';
          document.getElementById('jbReason').value = '';
          shots = [];
          paintShots();
          say(d.email ? '已进入举报队列（编号 #' + d.id + '）。处理结论发送到账号绑定邮箱，48 小时内给出。'
                      : '已进入举报队列（编号 #' + d.id + '）。账号未绑定邮箱，结论只在管理后台记录。', 'ok');
          return;
        }
        var err = (d && d.error) || '';
        if (err === 'login_required') say('登录状态已失效，请重新登录后提交。', 'bad');
        else if (err === 'need_target') say('请填写玩家名或建筑坐标。', 'bad');
        else if (err === 'reason_too_short') say('说明至少写一句，需包含发生时间与具体行为。', 'bad');
        else if (err === 'image_too_large') say('有截图超过大小上限，移除后重新添加。', 'bad');
        else if (err === 'bad_image') say('截图格式无法识别，换一张 JPG 或 PNG。', 'bad');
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
