export const EXPO_ADMIN_HTML = `<script>
(function(){
  var nav = document.getElementById('expoAdminNav');
  if (!nav) return;
  var TOK = '';
  try { TOK = localStorage.getItem('tst_token') || ''; } catch(e) { TOK = ''; }
  var ST = 'pending';

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;'); }
  function say(t, bad){
    var el = document.getElementById('expoMsg');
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
  function panel(){
    var opts = [['pending','待审核'],['live','已通过'],['rejected','已退回']].map(function(p){
      return '<option value="' + p[0] + '"' + (ST === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
    }).join('');
    return '<div class="section-title">机械博览会 · 投稿审核</div>' +
      '<div class="card"><div class="muted" style="line-height:1.9">审核对象为网易基岩版机械动力作品。审核前需进服，按投稿填写的游戏 ID 与坐标实地核对：机器是否存在、是否本人作品、是否存在卡服或高频机关、是否与简介一致。确认后在本页登记四项评分与结论。' +
      '<br>活动阶段按北京时间实时计算，审核不设时间门槛；投票仅在展示与投票阶段开放。</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px">' +
      '<select id="expoSt" style="width:auto;min-width:140px">' + opts + '</select>' +
      '<button class="btn btn-sm" type="button" id="expoReload">读取列表</button>' +
      '<span class="muted" id="expoPhase"></span></div>' +
      '<div class="muted" id="expoMsg" style="margin-top:10px;min-height:20px"></div></div>' +
      '<div id="expoList" style="margin-top:14px"><div class="card"><div class="muted">正在读取投稿…</div></div></div>';
  }
  function card(w){
    var imgs = '';
    var n = Number(w.shots || 0);
    for (var i = 0; i < n; i++) {
      imgs += '<img src="/api/expo/img?id=' + encodeURIComponent(w.id) + '&n=' + i + '" alt="" loading="lazy" style="width:132px;height:88px;object-fit:cover;border-radius:6px;border:1px solid var(--border);background:var(--bg)">';
    }
    var stName = w.status === 'live' ? '已通过' : (w.status === 'rejected' ? '已退回' : '待审核');
    var stColor = w.status === 'live' ? '#15803d' : (w.status === 'rejected' ? '#b91c1c' : '#a16207');
    return '<div class="card" data-expo-card="' + esc(w.id) + '" style="margin-bottom:14px">' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<div style="font-size:17px;font-weight:700">' + esc(w.name) + '</div>' +
      '<span class="pill" style="background:rgba(161,98,7,.12);color:' + stColor + '">' + stName + '</span>' +
      '<span class="muted">' + esc(w.cat) + ' · 游戏 ID ' + esc(w.gid || '-') + ' · 坐标 ' + esc(w.coord || '-') + ' · 投稿人 ' + esc(w.owner) + ' · ' + when(w.createdAt) + ' · ' + Number(w.votes || 0) + ' 票</span></div>' +
      '<div class="muted" style="margin-top:8px">' + (Number(w.visit) ? '允许参观' : '不允许参观') + (w.video ? ' · 视频链接：' + esc(w.video) : ' · 未附视频') + '</div>' +
      '<div style="white-space:pre-wrap;margin-top:10px">' + esc(w.intro) + '</div>' +
      (imgs ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + imgs + '</div>' : '<div class="muted" style="margin-top:10px">未上传截图。</div>') +
      (w.reason ? '<div class="muted" style="margin-top:10px">退回原因：' + esc(w.reason) + '</div>' : '') +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px">' +
      '<label class="field" style="margin:0"><span>创意 0-100</span><input type="number" min="0" max="100" data-expo-k="0" value="' + (Number(w.scores[0]) || '') + '"></label>' +
      '<label class="field" style="margin:0"><span>实用 0-100</span><input type="number" min="0" max="100" data-expo-k="1" value="' + (Number(w.scores[1]) || '') + '"></label>' +
      '<label class="field" style="margin:0"><span>完成度 0-100</span><input type="number" min="0" max="100" data-expo-k="2" value="' + (Number(w.scores[2]) || '') + '"></label>' +
      '<label class="field" style="margin:0"><span>展示效果 0-100</span><input type="number" min="0" max="100" data-expo-k="3" value="' + (Number(w.scores[3]) || '') + '"></label></div>' +
      '<label class="field" style="margin:12px 0 0"><span>退回原因（退回时必填，4 字以上，投稿人可见）</span><input type="text" data-expo-note maxlength="200" placeholder="说明需要补正的内容"></label>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-primary btn-sm" type="button" data-expo-act="pass" data-expo-id="' + esc(w.id) + '">通过并计分</button>' +
      '<button class="btn btn-danger btn-sm" type="button" data-expo-act="reject" data-expo-id="' + esc(w.id) + '">退回</button></div>' +
      '</div>';
  }
  function draw(list){
    var box = document.getElementById('expoList');
    if (!box) return;
    if (!list || !list.length) {
      box.innerHTML = '<div class="card"><div class="muted">' + (ST === 'pending' ? '当前没有待审核投稿。' : (ST === 'live' ? '当前没有已通过投稿。' : '当前没有已退回投稿。')) + '</div></div>';
      return;
    }
    box.innerHTML = list.map(card).join('');
  }
  function load(){
    var box = document.getElementById('expoList');
    var ph = document.getElementById('expoPhase');
    if (!TOK) {
      if (box) box.innerHTML = '<div class="card"><div class="muted">未检测到登录凭证，请先登录管理员账号。</div></div>';
      say('', false);
      return;
    }
    if (box) box.innerHTML = '<div class="card"><div class="muted">正在读取投稿…</div></div>';
    fetch('/api/expo/admin?st=' + ST, { headers: { Authorization: 'Bearer ' + TOK }, cache: 'no-store' })
      .then(function(r){ return r.json().catch(function(){ return { ok:false, error:'响应解析失败' }; }); })
      .then(function(d){
        if (!d || !d.ok) {
          var e = d && d.error;
          var txt = e === 'forbidden'
            ? '当前账号无审核权限。服务器仅放行管理员账号，请确认登录账号在管理员名单内。'
            : (e ? '读取失败：' + e + '。' : '读取失败：接口未返回数据。');
          if (box) box.innerHTML = '<div class="card"><div class="muted">' + esc(txt) + '</div></div>';
          say('', true);
          return;
        }
        if (ph) ph.textContent = d.phase ? ('当前阶段：' + d.phase.name + '（第 ' + d.phase.day + ' 天）') : '';
        var list = d.list || [];
        say('共 ' + list.length + ' 项' + (d.who && d.who !== 'key' ? ' · 审核人 ' + d.who : '') + (ST === 'pending' ? ' · 待审核' : ''), false);
        draw(list);
        var cnt = document.getElementById('expoNavCnt');
        if (cnt && ST === 'pending') cnt.textContent = list.length ? String(list.length) : '';
      })
      .catch(function(){
        if (box) box.innerHTML = '<div class="card"><div class="muted">网络中断，读取失败。请检查连接后重试。</div></div>';
        say('', true);
      });
  }
  function review(id, act, btn){
    var c = document.querySelector('[data-expo-card="' + id + '"]');
    if (!c) return;
    var scores = [0, 0, 0, 0];
    var ins = c.querySelectorAll('input[data-expo-k]');
    for (var i = 0; i < ins.length; i++) scores[Number(ins[i].getAttribute('data-expo-k'))] = Number(ins[i].value || 0);
    var note = ((c.querySelector('[data-expo-note]') || {}).value || '').trim();
    if (act === 'reject' && note.length < 4) { say('退回需填写原因，且不少于 4 字。', true); return; }
    for (var j = 0; j < scores.length; j++) {
      if (scores[j] < 0 || scores[j] > 100) { say('评分需在 0 到 100 之间。', true); return; }
    }
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = '提交中';
    fetch('/api/expo/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOK },
      body: JSON.stringify({ op: 'review', id: id, decision: act, note: note, scores: scores })
    }).then(function(r){ return r.json(); }).then(function(d){
      btn.disabled = false;
      btn.textContent = old;
      if (d && d.ok) {
        say(act === 'pass' ? ('已通过，管理评分 ' + d.score + '。') : (d.final ? '已退回，该投稿已用尽重投资格。' : '已退回，投稿人可修改后重投一次。'), false);
        load();
        return;
      }
      var map = { need_reason: '退回需填写原因，且不少于 4 字。', forbidden: '无审核权限。', not_found: '投稿不存在。', bad_decision: '操作无效。', bad_json: '提交格式有误。' };
      say(map[(d && d.error) || ''] || ('操作未成功：' + ((d && d.error) || '未知错误') + '。'), true);
    }).catch(function(){
      btn.disabled = false;
      btn.textContent = old;
      say('网络中断，提交未完成。请重试。', true);
    });
  }
  function show(){
    var m = document.getElementById('mainArea');
    if (!m) return;
    var items = document.querySelectorAll('.side .nav-item');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('active', items[i] === nav);
    m.innerHTML = panel();
    var sel = document.getElementById('expoSt');
    if (sel) sel.addEventListener('change', function(){ ST = sel.value; load(); });
    var re = document.getElementById('expoReload');
    if (re) re.addEventListener('click', function(){ load(); });
    var list = document.getElementById('expoList');
    if (list) list.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-expo-act]') : null;
      if (!t) return;
      review(t.getAttribute('data-expo-id'), t.getAttribute('data-expo-act'), t);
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
