export const REPORT_ADMIN_HTML = `<script>
(function(){
  var nav = document.getElementById('reportAdminNav');
  if (!nav) return;
  var TOK = '';
  try { TOK = localStorage.getItem('tst_token') || ''; } catch(e) { TOK = ''; }
  var ST = '';
  var LIST = [];
  var URLS = {};
  var STNAME = { pending: '待处理', reviewing: '处理中', done: '已结案', rejected: '不予受理' };
  var MAILNAME = { sent: '已发送', no_key: '未配置邮件服务', no_mail_addr: '账号无邮箱', fail: '发送失败', skipped: '未发送', pending: '待发送' };

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function when(sec){
    var n = Number(sec || 0);
    if (!n) return '-';
    var d = new Date(n * 1000);
    function p(x){ return x < 10 ? '0' + x : '' + x; }
    return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function say(t, bad){
    var el = document.getElementById('rpMsg');
    if (!el) return;
    el.textContent = t || '';
    el.style.color = bad ? '#B23A2E' : 'var(--text-secondary)';
  }
  function headers(){
    var h = { 'Authorization': 'Bearer ' + TOK };
    try { var pw = sessionStorage.getItem('tst_admin_pw') || ''; if (pw) h['x-admin-pw'] = pw; } catch(e) {}
    return h;
  }
  function panel(){
    var opts = [['','全部'],['pending','待处理'],['reviewing','处理中'],['done','已结案'],['rejected','不予受理']].map(function(p){
      return '<option value="' + p[0] + '"' + (ST === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
    }).join('');
    return '<div class="section-title">举报处理</div>' +
      '<div class="card"><div class="muted" style="line-height:1.9">玩家在官网举报页提交的举报进入本页。页面显示提交时的玩家名、说明与随附聊天记录；截图点缩略图查看原图。结论保存后可勾选向举报人账号邮箱发送处理结果。</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px">' +
      '<select id="rpSt" style="width:auto;min-width:140px">' + opts + '</select>' +
      '<button class="btn btn-sm" type="button" id="rpReload">读取列表</button>' +
      '<span class="muted" id="rpCnt"></span></div>' +
      '<div class="muted" id="rpMsg" style="margin-top:10px;min-height:20px"></div></div>' +
      '<div id="rpList" style="margin-top:14px"><div class="card"><div class="muted">正在读取举报…</div></div></div>';
  }

  function card(r){
    var sOpts = ['pending','reviewing','done','rejected'].map(function(k){
      return '<option value="' + k + '"' + ((r.status || 'pending') === k ? ' selected' : '') + '>' + STNAME[k] + '</option>';
    }).join('');
    var mail = r.by_email
      ? ('举报人邮箱：' + esc(r.by_email)) + (r.mail_state ? '　邮件：' + (MAILNAME[r.mail_state] || r.mail_state) + (r.mail_ts ? '（' + when(r.mail_ts) + '）' : '') : '')
      : '举报人未绑定邮箱，无法发送邮件通知';
    var thumbs = (r.images || []).map(function(im){
      return '<span data-rp-img="' + im.id + '" style="display:inline-block;width:96px;height:72px;border:1px solid var(--border);border-radius:8px;background:#eef2ef center/cover no-repeat;cursor:zoom-in;margin:0 8px 8px 0;vertical-align:top"></span>';
    }).join('');
    var snapHtml = '';
    try {
      var arr = JSON.parse(r.snapshot || '[]');
      if (arr && arr.length) {
        snapHtml = '<details style="margin-top:8px"><summary class="muted" style="cursor:pointer;font-size:12px;line-height:1.8">提交时自动附带聊天记录 ' + arr.length + ' 条</summary>' +
          '<div class="muted" style="font-size:12px;line-height:1.8;max-height:220px;overflow:auto;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-top:6px;white-space:pre-wrap">' +
          arr.map(function(m){ return '[' + when(m.ts) + '] ' + esc(m.name || '') + '：' + esc(m.msg || ''); }).join('\\n') + '</div></details>';
      }
    } catch(e) {}
    return '<div class="card" data-rp-card="' + r.id + '" style="margin-bottom:12px">' +
      '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline">' +
      '<div style="font-weight:700">#' + r.id + '　被举报：' + esc(r.target || '-') + '</div>' +
      '<div class="muted" style="font-size:12px">' + esc(r.by_name || '-') + ' · ' + when(r.ts) + ' · ' + (STNAME[r.status || 'pending'] || '待处理') + '</div></div>' +
      '<div class="muted" style="font-size:13px;line-height:1.9;margin:10px 0;white-space:pre-wrap">' + esc(r.reason || '') + '</div>' +
      (thumbs ? '<div style="margin:8px 0 2px">' + thumbs + '</div>' : '') + snapHtml +
      '<div class="muted" style="font-size:12px;line-height:1.8;margin:10px 0 0">' + mail + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;margin-top:10px">' +
      '<select data-rp-status="' + r.id + '" style="width:auto;min-width:120px">' + sOpts + '</select>' +
      '<textarea data-rp-reply="' + r.id + '" rows="2" style="flex:1;min-width:220px" placeholder="处理结论（结案或不予受理时至少 4 字，将写入邮件与记录）">' + esc(r.reply || '') + '</textarea></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px">' +
      '<label class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" data-rp-mail="' + r.id + '"' + (r.by_email ? '' : ' disabled') + ' style="width:auto"> 同时发送邮件给举报人</label>' +
      '<button class="btn btn-sm" type="button" data-rp-save="' + r.id + '">保存</button>' +
      '</div></div>';
  }

  function paint(){
    var box = document.getElementById('rpList');
    if (!box) return;
    var rows = LIST.filter(function(r){ return !ST || (r.status || 'pending') === ST; });
    document.getElementById('rpCnt').textContent = '共 ' + LIST.length + ' 条，当前显示 ' + rows.length + ' 条';
    if (!rows.length) { box.innerHTML = '<div class="card"><div class="muted">' + (LIST.length ? '当前状态下没有举报记录。' : '暂无举报记录。') + '</div></div>'; return; }
    box.innerHTML = rows.map(card).join('');
    for (var i = 0; i < rows.length; i++) {
      (function(r){
        (r.images || []).forEach(function(im){ loadImg(r.id, im.id); });
      })(rows[i]);
    }
  }

  function loadImg(rid, iid){
    var key = rid + '_' + iid;
    if (URLS[key]) return;
    fetch('/api/report-admin?img=' + iid, { headers: headers(), cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
      .then(function(blob){
        URLS[key] = URL.createObjectURL(blob);
        var el = document.querySelector('[data-rp-img="' + iid + '"]');
        if (el) el.style.backgroundImage = 'url(' + URLS[key] + ')';
      }).catch(function(){});
  }

  function load(){
    if (!TOK) { document.getElementById('rpList').innerHTML = '<div class="card"><div class="muted">需要管理员登录。重新登录后台后再打开本页。</div></div>'; return; }
    fetch('/api/report-admin', { headers: headers(), cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (d && d.ok) { LIST = d.reports || []; paint(); return; }
        var m = { forbidden: '当前账号没有管理权限。', no_db: '数据库连接不可用。', db_error: '读取举报失败，数据库返回错误。' };
        document.getElementById('rpList').innerHTML = '<div class="card"><div class="muted">' + (m[d && d.error] || '读取举报失败：' + ((d && d.error) || '未知错误')) + '</div></div>';
      }).catch(function(){
        document.getElementById('rpList').innerHTML = '<div class="card"><div class="muted">请求没有送达服务器，检查网络后重试。</div></div>';
      });
  }

  function save(id, btn){
    var stEl = document.querySelector('[data-rp-status="' + id + '"]');
    var rpEl = document.querySelector('[data-rp-reply="' + id + '"]');
    var mlEl = document.querySelector('[data-rp-mail="' + id + '"]');
    var status = stEl ? stEl.value : 'pending';
    var reply = rpEl ? rpEl.value.trim() : '';
    var sendMail = !!(mlEl && mlEl.checked);
    if ((status === 'done' || status === 'rejected') && reply.length < 4) { say('判定为已结案或不予受理时，处理结论至少 4 个字。', true); return; }
    if (sendMail && !mlEl.value && !reply) { say('发送邮件前填写处理结论。', true); return; }
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = '提交中';
    fetch('/api/report-admin', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
      body: JSON.stringify({ id: Number(id), status: status, reply: reply, sendMail: sendMail })
    }).then(function(r){ return r.json(); }).then(function(d){
      btn.disabled = false;
      btn.textContent = old;
      if (d && d.ok) {
        var mailTxt = sendMail ? ('邮件：' + (MAILNAME[d.mail] || d.mail || '未发送') + (d.detail ? '（' + d.detail + '）' : '')) : '未发送邮件';
        say('#' + id + ' 已保存为「' + d.status + '」。' + mailTxt, sendMail && d.mail !== 'sent');
        load();
        return;
      }
      var map = { need_reply: '处理结论至少 4 个字。', forbidden: '当前账号没有处理权限。', not_found: '该举报不存在。', bad_status: '状态不合法。', db_error: '保存失败，数据库返回错误。' };
      say(map[(d && d.error) || ''] || ('操作未成功：' + ((d && d.error) || '未知错误')), true);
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
    var sel = document.getElementById('rpSt');
    if (sel) sel.addEventListener('change', function(){ ST = sel.value; paint(); });
    var re = document.getElementById('rpReload');
    if (re) re.addEventListener('click', function(){ say('', false); load(); });
    var list = document.getElementById('rpList');
    if (list) list.addEventListener('click', function(e){
      var saveBtn = e.target.closest ? e.target.closest('[data-rp-save]') : null;
      if (saveBtn) { save(saveBtn.getAttribute('data-rp-save'), saveBtn); return; }
      var th = e.target.closest ? e.target.closest('[data-rp-img]') : null;
      if (th) {
        var iid = th.getAttribute('data-rp-img');
        var found = null;
        for (var k in URLS) { if (k.slice(-('_' + iid).length) === '_' + iid) found = URLS[k]; }
        if (found) window.open(found, '_blank', 'noopener');
      }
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
