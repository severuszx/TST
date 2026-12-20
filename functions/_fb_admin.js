export const FB_ADMIN_HTML = `<script>
(function(){
  var nav = document.getElementById('fbAdminNav');
  if (!nav) return;
  var TOK = '';
  try { TOK = localStorage.getItem('tst_token') || ''; } catch(e) { TOK = ''; }
  var ST = 'pending';
  var LAST = [];

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function say(t, bad){
    var el = document.getElementById('fbMsg');
    if (!el) return;
    el.textContent = t || '';
    el.style.color = bad ? '#B23A2E' : 'var(--text-secondary)';
  }
  function when(sec){
    var n = Number(sec || 0);
    if (!n) return '-';
    var d = new Date(n * 1000);
    function p(x){ return x < 10 ? '0' + x : '' + x; }
    return (d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  var STNAME = { pending: '待处理', reviewing: '处理中', adopted: '已采纳', rejected: '未采纳', done: '已完成' };
  var MAILNAME = { sent: '已发送', no_key: '未配置邮件服务', no_mail_addr: '账号无邮箱', fail: '发送失败', pending: '待发送', skipped: '未发送' };

  function panel(){
    var opts = [['','全部'],['pending','待处理'],['reviewing','处理中'],['adopted','已采纳'],['rejected','未采纳'],['done','已完成']].map(function(p){
      return '<option value="' + p[0] + '"' + (ST === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
    }).join('');
    return '<div class="section-title">反馈处理</div>' +
      '<div class="card"><div class="muted" style="line-height:1.9">玩家提交的反馈全部进入本页。处理说明会在玩家端显示，勾选「同时发送邮件」时按账号绑定邮箱发出处理结果通知。' +
      '<br>邮件发送依赖 RESEND_KEY 环境变量；未配置时状态记为「未配置邮件服务」，可在本页重发。</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px">' +
      '<select id="fbSt" style="width:auto;min-width:140px">' + opts + '</select>' +
      '<button class="btn btn-sm" type="button" id="fbReload">读取列表</button>' +
      '<span class="muted" id="fbCnt"></span></div>' +
      '<div class="muted" id="fbMsg" style="margin-top:10px;min-height:20px"></div></div>' +
      '<div id="fbList" style="margin-top:14px"><div class="card"><div class="muted">正在读取反馈…</div></div></div>';
  }

  function card(r){
    var sOpts = ['pending','reviewing','adopted','rejected','done'].map(function(k){
      return '<option value="' + k + '"' + (r.status === k ? ' selected' : '') + '>' + STNAME[k] + '</option>';
    }).join('');
    return '<div class="card" data-fb-card="' + r.id + '" style="margin-bottom:12px">' +
      '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline">' +
      '<div style="font-weight:700">#' + r.id + '　' + esc(r.title) + '</div>' +
      '<div class="muted" style="font-size:12px">' + esc(r.kind) + ' · ' + esc(r.nick || '-') + ' · ' + when(r.created) + '</div></div>' +
      '<div class="muted" style="font-size:13px;line-height:1.9;margin:10px 0;white-space:pre-wrap">' + esc(r.body) + '</div>' +
      '<div class="muted" style="font-size:12px;line-height:1.8">客户端：' + esc(r.client || '-') + '　公开：' + (r.pub ? '允许' : '不公开') + '　通知邮件：' + (MAILNAME[r.mail] || r.mail || '未发送') + (r.mailAt ? '（' + when(r.mailAt) + '）' : '') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px">' +
      '<select data-fb-st="' + r.id + '" style="width:auto;min-width:120px">' + sOpts + '</select>' +
      '<label class="muted" style="font-size:13px;display:flex;align-items:center;gap:6px"><input type="checkbox" data-fb-notify="' + r.id + '" checked style="width:auto">同时发送邮件</label>' +
      '<button class="btn btn-sm" type="button" data-fb-act="save" data-fb-id="' + r.id + '">保存处理结果</button>' +
      '<button class="btn btn-sm" type="button" data-fb-act="resend" data-fb-id="' + r.id + '">重发邮件</button>' +
      '</div>' +
      '<textarea data-fb-reply="' + r.id + '" placeholder="处理说明，会显示给提交人并写入邮件；判定采纳、未采纳或已完成时至少 4 个字" style="width:100%;box-sizing:border-box;min-height:76px;margin-top:10px;font:inherit;font-size:13.5px;line-height:1.8;padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text)">' + esc(r.reply || '') + '</textarea>' +
      '</div>';
  }

  function load(){
    var box = document.getElementById('fbList');
    if (!box) return;
    box.innerHTML = '<div class="card"><div class="muted">正在读取…</div></div>';
    fetch('/api/fb?op=admin&st=' + encodeURIComponent(ST), { headers: { Authorization: 'Bearer ' + TOK }, cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (!d || !d.ok) {
          box.innerHTML = '<div class="card"><div class="muted">' + (d && d.error === 'forbidden' ? '当前账号没有反馈处理权限。使用管理员账号登录后再打开本页。' : '读取失败，稍后重试。') + '</div></div>';
          return;
        }
        LAST = d.list || [];
        var c = d.counts || {};
        var cEl = document.getElementById('fbCnt');
        if (cEl) cEl.textContent = '待处理 ' + (c.pending || 0) + ' · 处理中 ' + (c.reviewing || 0) + ' · 已采纳 ' + (c.adopted || 0) + ' · 已完成 ' + (c.done || 0);
        if (!LAST.length) {
          box.innerHTML = '<div class="card"><div class="muted">该筛选下没有反馈。</div></div>';
          return;
        }
        box.innerHTML = LAST.map(card).join('');
      })
      .catch(function(){
        box.innerHTML = '<div class="card"><div class="muted">读取没有送达服务器，检查网络后重试。</div></div>';
      });
  }

  function act(id, kind, btn){
    var c = document.querySelector('[data-fb-card="' + id + '"]');
    if (!c) return;
    var st = (c.querySelector('[data-fb-st]') || {}).value || '';
    var reply = ((c.querySelector('[data-fb-reply]') || {}).value || '').trim();
    var notify = !!(c.querySelector('[data-fb-notify]') || {}).checked;
    if (kind === 'save' && (st === 'adopted' || st === 'rejected' || st === 'done') && reply.length < 4) {
      say('判定为采纳、未采纳或已完成时，处理说明至少 4 个字。', true);
      return;
    }
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = '提交中';
    var body = kind === 'resend' ? { id: Number(id) } : { id: Number(id), status: st, reply: reply, notify: notify };
    fetch('/api/fb?op=' + (kind === 'resend' ? 'resend' : 'set'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOK },
      body: JSON.stringify(body)
    }).then(function(r){ return r.json(); }).then(function(d){
      btn.disabled = false;
      btn.textContent = old;
      if (d && d.ok) {
        var m = kind === 'resend' ? '邮件重发结果：' : '已保存。邮件：';
        var extra = d.mail === 'sent' ? '已发送。' : (MAILNAME[d.mail] || d.mail || '未发送') + (d.detail ? '（' + d.detail + '）' : '');
        say(m + extra, d.mail === 'sent' ? false : true);
        load();
        return;
      }
      var map = { need_reply: '处理说明至少 4 个字。', forbidden: '没有处理权限。', not_found: '该反馈不存在。', bad_status: '状态值不合法。' };
      say(map[(d && d.error) || ''] || ('操作未成功：' + ((d && d.error) || '未知错误') + '。'), true);
    }).catch(function(){
      btn.disabled = false;
      btn.textContent = old;
      say('提交没有送达服务器，检查网络后重试。', true);
    });
  }

  function show(){
    var m = document.getElementById('mainArea');
    if (!m) return;
    var items = document.querySelectorAll('.side .nav-item');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('active', items[i] === nav);
    m.innerHTML = panel();
    var sel = document.getElementById('fbSt');
    if (sel) sel.addEventListener('change', function(){ ST = sel.value; load(); });
    var re = document.getElementById('fbReload');
    if (re) re.addEventListener('click', function(){ load(); });
    var list = document.getElementById('fbList');
    if (list) list.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-fb-act]') : null;
      if (!t) return;
      act(t.getAttribute('data-fb-id'), t.getAttribute('data-fb-act'), t);
    });
    load();
  }
  nav.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); show(); }, true);
  document.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.side .nav-item') : null;
    if (b && b !== nav) nav.classList.remove('active');
  });
})();
</script>`;
