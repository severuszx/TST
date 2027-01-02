export const AXI_ADMIN_HTML = `<script>
(function(){
  var nav = document.getElementById('axiAdminNav');
  if (!nav) return;
  var TOK = '';
  try { TOK = localStorage.getItem('tst_token') || ''; } catch(e) { TOK = ''; }

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function say(t, bad){
    var el = document.getElementById('axiMsg');
    if (!el) return;
    el.textContent = t || '';
    el.style.color = bad ? '#B23A2E' : '';
  }
  function api(body){
    return fetch('/api/axi-key', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + TOK },
      body: JSON.stringify(body)
    }).then(function(r){ return r.json(); });
  }
  function panel(){
    return '<div class="section-title">阿汐分享码</div>' +
      '<div class="card"><div class="muted" style="margin-bottom:12px;font-size:12.5px">上限填 0 表示不限。</div>' +
      '<label class="field"><span>新建激活码</span><input type="text" id="axiNewCode" placeholder="至少 4 个字符" maxlength="40"></label>' +
      '<label class="field"><span>每日上限</span><input type="number" id="axiNewLimit" min="0" value="0"></label>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" type="button" id="axiAdd">保存</button>' +
      '<button class="btn" type="button" id="axiRnd">随机生成</button>' +
      '<button class="btn" type="button" id="axiRe">刷新列表</button></div>' +
      '<div class="muted" id="axiMsg" style="margin-top:12px;min-height:20px"></div></div>' +
      '<div class="section-title">已创建的码</div>' +
      '<div class="card" id="axiList"><div class="muted">正在读取…</div></div>' +
      '<div class="section-title" id="axiChatTitle" style="display:none">分享码聊天记录</div>' +
      '<div class="card" id="axiChatBox" style="display:none"></div>';
  }
  function draw(keys){
    var box = document.getElementById('axiList');
    if (!box) return;
    if (!keys || !keys.length) { box.innerHTML = '<div class="muted">暂未创建激活码。</div>'; return; }
    var h = '';
    keys.forEach(function(k){
      var on = Number(k.enabled) === 1;
      var lim = Number(k.daily_limit) || 0;
      h += '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--border);flex-wrap:wrap">' +
        '<code style="flex:1;min-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px">' + esc(k.code) + '</code>' +
        '<span class="pill ' + (on ? 'on' : 'off') + '" style="flex:none">' + (on ? '已启用' : '已停用') + '</span>' +
        '<input type="number" min="0" value="' + lim + '" data-axi-limit="' + esc(k.code) + '" style="width:68px;padding:5px 8px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);font-size:13px">' +
        '<button class="btn btn-sm" type="button" data-axi-savelimit="' + esc(k.code) + '">保存上限</button>' +
        '<button class="btn btn-sm" type="button" data-axi-copy="' + esc(k.code) + '">复制链接</button>' +
        '<button class="btn btn-sm" type="button" data-axi-chat="' + esc(k.code) + '">查看聊天</button>' +
        '<button class="btn btn-sm" type="button" data-axi-toggle="' + esc(k.code) + '" data-axi-to="' + (on ? 'off' : 'on') + '">' + (on ? '停用' : '启用') + '</button>' +
        '</div>';
    });
    box.innerHTML = h;
  }
  function load(){
    var box = document.getElementById('axiList');
    if (!TOK) {
      if (box) box.innerHTML = '<div class="muted">未检测到登录凭证，请先登录后返回本页。</div>';
      return;
    }
    api({ action: 'get' }).then(function(d){
      if (d && d.ok) { draw(d.keys); return; }
      if (box) box.innerHTML = '<div class="muted">' + (d && d.error === 'forbidden' ? '当前账号无管理员权限。' : '读取失败，请刷新重试。') + '</div>';
    }).catch(function(){
      if (box) box.innerHTML = '<div class="muted">网络异常，请刷新重试。</div>';
    });
    var add = document.getElementById('axiAdd');
    var rnd = document.getElementById('axiRnd');
    var re = document.getElementById('axiRe');
    if (add) add.addEventListener('click', function(){
      var inp = document.getElementById('axiNewCode');
      var lm = document.getElementById('axiNewLimit');
      var c = ((inp && inp.value) || '').trim();
      if (c.length < 4) { say('激活码至少 4 个字符。', true); return; }
      add.disabled = true;
      api({ action: 'set', code: c, limit: Number(lm && lm.value) || 0 }).then(function(d){
        add.disabled = false;
        if (d && d.ok) { if (inp) inp.value = ''; say('已保存。'); load(); }
        else say((d && d.msg) || '保存失败，请重试。', true);
      }).catch(function(){ add.disabled = false; say('网络异常，请稍后重试。', true); });
    });
    if (rnd) rnd.addEventListener('click', function(){
      var lm = document.getElementById('axiNewLimit');
      rnd.disabled = true;
      api({ action: 'random', limit: Number(lm && lm.value) || 0 }).then(function(d){
        rnd.disabled = false;
        if (d && d.ok) { say('已生成 ' + d.code + '。'); load(); }
        else say('生成失败，请重试。', true);
      }).catch(function(){ rnd.disabled = false; say('网络异常，请稍后重试。', true); });
    });
    if (re) re.addEventListener('click', function(){ load(); });
    var list = document.getElementById('axiList');
    if (list) list.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-axi-copy],[data-axi-toggle],[data-axi-savelimit],[data-axi-chat]') : null;
      if (!t) return;
      var cp = t.getAttribute('data-axi-copy');
      if (cp) {
        var url = location.origin + '/chat?k=' + encodeURIComponent(cp);
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(function(){ say('已复制：' + url); }).catch(function(){ say(url); });
        } else { say(url); }
        return;
      }
      var ch = t.getAttribute('data-axi-chat');
      if (ch) { loadChats(ch); return; }
      var sl = t.getAttribute('data-axi-savelimit');
      if (sl) {
        var inp = list.querySelector('input[data-axi-limit="' + sl.replace(/"/g, '') + '"]');
        var v = Number(inp && inp.value) || 0;
        t.disabled = true;
        api({ action: 'limit', code: sl, limit: v }).then(function(d){
          t.disabled = false;
          if (d && d.ok) { say(v > 0 ? ('每日上限已设为 ' + v + ' 次。') : '已改为不限次数。'); load(); }
          else say('保存失败，请重试。', true);
        }).catch(function(){ t.disabled = false; say('网络异常，请稍后重试。', true); });
        return;
      }
      var code = t.getAttribute('data-axi-toggle');
      if (code) {
        t.disabled = true;
        api({ action: t.getAttribute('data-axi-to'), code: code }).then(function(d){
          t.disabled = false;
          if (d && d.ok) { say(t.getAttribute('data-axi-to') === 'off' ? '已停用。' : '已启用。'); load(); }
          else say('操作失败，请重试。', true);
        }).catch(function(){ t.disabled = false; say('网络异常，请稍后重试。', true); });
      }
    });
  }
  function fmtTs(ts){
    var n = Number(ts) || 0;
    if (!n) return '';
    var d = new Date(n);
    var p = function(x){ return x < 10 ? '0' + x : '' + x; };
    return (d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function loadChats(code){
    var title = document.getElementById('axiChatTitle');
    var box = document.getElementById('axiChatBox');
    if (!box || !title) return;
    title.style.display = '';
    title.textContent = '分享码聊天记录 · ' + code;
    box.style.display = '';
    box.innerHTML = '<div class="muted">正在读取…</div>';
    fetch('/api/axi-log?share=' + encodeURIComponent(code), {
      headers: { authorization: 'Bearer ' + TOK },
      cache: 'no-store'
    }).then(function(r){ return r.json(); }).then(function(d){
      if (!d || !d.ok) {
        box.innerHTML = '<div class="muted">' + (d && d.error === 'forbidden' ? '当前账号无管理员权限。' : '读取失败，请刷新重试。') + '</div>';
        return;
      }
      var list = d.sessions || [];
      if (!list.length) {
        box.innerHTML = '<div class="muted">这个分享码下还没有聊天记录。</div>';
        return;
      }
      var h = '<div class="muted" style="margin-bottom:10px;font-size:12.5px">共 ' + list.length + ' 位访客，' + (Number(d.total) || 0) + ' 条消息。</div>';
      list.forEach(function(g, gi){
        h += '<div style="padding:' + (gi ? '14px 0 4px' : '4px 0') + ';border-top:1px solid var(--border)">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:8px">访客 ' + (list.length - gi) + ' · ' + g.count + ' 条 · ' + esc(fmtTs(g.last)) + '</div>';
        (g.messages || []).forEach(function(m){
          var me = m.role === 'user';
          h += '<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-start">' +
            '<span class="pill" style="flex:none;min-width:38px;text-align:center">' + (me ? '玩家' : '阿汐') + '</span>' +
            '<div style="flex:1;min-width:0;font-size:13px;line-height:1.7;white-space:pre-wrap;word-break:break-word">' + esc(m.content) + '</div>' +
            '<span class="muted" style="flex:none;font-size:11.5px;padding-top:2px">' + esc(fmtTs(m.ts)) + '</span></div>';
        });
        h += '</div>';
      });
      box.innerHTML = h;
    }).catch(function(){
      box.innerHTML = '<div class="muted">网络异常，请刷新重试。</div>';
    });
  }
  function show(){
    var m = document.getElementById('mainArea');
    if (!m) return;
    var items = document.querySelectorAll('.side .nav-item');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('active', items[i] === nav);
    m.innerHTML = panel();
    load();
  }
  nav.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); show(); }, true);
  document.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.side .nav-item') : null;
    if (b && b !== nav) nav.classList.remove('active');
  });
})();
</script>`;