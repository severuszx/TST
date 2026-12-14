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
      '<div class="card"><div class="muted" style="margin-bottom:12px;line-height:1.9">拿到码的人打开 <b>/chat</b> 就能聊，不用登录，对话不写库、刷新就清。默认不限条数；在列表里填数字就能给某个码设每天上限，填 0 又变不限。</div>' +
      '<label class="field"><span>开一个码</span><input type="text" id="axiNewCode" placeholder="自己起一个，比如 tst-0812，至少 4 个字符" maxlength="40"></label>' +
      '<label class="field"><span>这个码每天多少条（0 = 不限）</span><input type="number" id="axiNewLimit" min="0" value="0"></label>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" type="button" id="axiAdd">保存这个码</button>' +
      '<button class="btn" type="button" id="axiRnd">随机生成一个</button>' +
      '<button class="btn" type="button" id="axiRe">刷新列表</button></div>' +
      '<div class="muted" id="axiMsg" style="margin-top:12px;min-height:20px"></div></div>' +
      '<div class="section-title">在用的码</div>' +
      '<div class="card" id="axiList"><div class="muted">正在读取…</div></div>';
  }
  function draw(keys){
    var box = document.getElementById('axiList');
    if (!box) return;
    if (!keys || !keys.length) { box.innerHTML = '<div class="muted">还没有码。上面开一个。</div>'; return; }
    var h = '';
    keys.forEach(function(k){
      var on = Number(k.enabled) === 1;
      var lim = Number(k.daily_limit) || 0;
      h += '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--border);flex-wrap:wrap">' +
        '<code style="flex:1;min-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px">' + esc(k.code) + '</code>' +
        '<span class="pill ' + (on ? 'on' : 'off') + '" style="flex:none">' + (on ? '在用' : '已停') + '</span>' +
        '<span class="muted" style="font-size:12.5px;flex:none">每天</span>' +
        '<input type="number" min="0" value="' + lim + '" data-axi-limit="' + esc(k.code) + '" style="width:68px;padding:5px 8px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);font-size:13px">' +
        '<span class="muted" style="font-size:12.5px;flex:none">条</span>' +
        '<button class="btn btn-sm" type="button" data-axi-savelimit="' + esc(k.code) + '">存上限</button>' +
        '<button class="btn btn-sm" type="button" data-axi-copy="' + esc(k.code) + '">复制链接</button>' +
        '<button class="btn btn-sm" type="button" data-axi-toggle="' + esc(k.code) + '" data-axi-to="' + (on ? 'off' : 'on') + '">' + (on ? '停用' : '启用') + '</button>' +
        '</div>';
    });
    box.innerHTML = h;
  }
  function load(){
    var box = document.getElementById('axiList');
    if (!TOK) {
      if (box) box.innerHTML = '<div class="muted">没读到登录凭证。先在官网登录一次，再回这页。</div>';
      return;
    }
    api({ action: 'get' }).then(function(d){
      if (d && d.ok) { draw(d.keys); return; }
      if (box) box.innerHTML = '<div class="muted">' + (d && d.error === 'forbidden' ? '这个账号不是管理员。' : '读不到列表，点刷新再试。') + '</div>';
    }).catch(function(){
      if (box) box.innerHTML = '<div class="muted">网络没通，点刷新再试。</div>';
    });
    var add = document.getElementById('axiAdd');
    var rnd = document.getElementById('axiRnd');
    var re = document.getElementById('axiRe');
    if (add) add.addEventListener('click', function(){
      var inp = document.getElementById('axiNewCode');
      var lm = document.getElementById('axiNewLimit');
      var c = ((inp && inp.value) || '').trim();
      if (c.length < 4) { say('码短了点，至少 4 个字符。', true); return; }
      add.disabled = true;
      api({ action: 'set', code: c, limit: Number(lm && lm.value) || 0 }).then(function(d){
        add.disabled = false;
        if (d && d.ok) { if (inp) inp.value = ''; say('好了，把链接发出去吧。'); load(); }
        else say((d && d.msg) || '没保存上。', true);
      }).catch(function(){ add.disabled = false; say('网络没通。', true); });
    });
    if (rnd) rnd.addEventListener('click', function(){
      var lm = document.getElementById('axiNewLimit');
      rnd.disabled = true;
      api({ action: 'random', limit: Number(lm && lm.value) || 0 }).then(function(d){
        rnd.disabled = false;
        if (d && d.ok) { say('生成了 ' + d.code + '，复制链接发出去就行。'); load(); }
        else say('没生成出来。', true);
      }).catch(function(){ rnd.disabled = false; say('网络没通。', true); });
    });
    if (re) re.addEventListener('click', function(){ load(); });
    var list = document.getElementById('axiList');
    if (list) list.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-axi-copy],[data-axi-toggle],[data-axi-savelimit]') : null;
      if (!t) return;
      var cp = t.getAttribute('data-axi-copy');
      if (cp) {
        var url = location.origin + '/chat?k=' + encodeURIComponent(cp);
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(function(){ say('链接复制好了：' + url); }).catch(function(){ say(url); });
        } else { say(url); }
        return;
      }
      var sl = t.getAttribute('data-axi-savelimit');
      if (sl) {
        var inp = list.querySelector('input[data-axi-limit="' + sl.replace(/"/g, '') + '"]');
        var v = Number(inp && inp.value) || 0;
        t.disabled = true;
        api({ action: 'limit', code: sl, limit: v }).then(function(d){
          t.disabled = false;
          if (d && d.ok) { say(v > 0 ? ('改成每天 ' + v + ' 条了。') : '改成不限了。'); load(); }
          else say('没改成。', true);
        }).catch(function(){ t.disabled = false; say('网络没通。', true); });
        return;
      }
      var code = t.getAttribute('data-axi-toggle');
      if (code) {
        t.disabled = true;
        api({ action: t.getAttribute('data-axi-to'), code: code }).then(function(d){
          t.disabled = false;
          if (d && d.ok) { say(t.getAttribute('data-axi-to') === 'off' ? '停了，这个码现在进不来。' : '开了。'); load(); }
          else say('没改成。', true);
        }).catch(function(){ t.disabled = false; say('网络没通。', true); });
      }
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
