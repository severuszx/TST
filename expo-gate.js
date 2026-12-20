/* 博览会：阶段按真实时间推进；管理员白名单与口令统一在此处理；审核台常显 */
(function () {
  'use strict';
  var START = '2026-12-20';
  var PHASES = [
    { key: 'pre', name: '预热公告', from: 1, to: 1 },
    { key: 'submit', name: '官网投稿', from: 2, to: 6 },
    { key: 'review', name: '审核与实地核查', from: 7, to: 8 },
    { key: 'vote', name: '展示与投票', from: 9, to: 14 },
    { key: 'settle', name: '统计结算', from: 15, to: 15 },
    { key: 'award', name: '发奖与公示', from: 16, to: 18 }
  ];
  var API = '/api/expo/';
  var KEY_STORE = 'tst_expo_key';
  var TOKEN = (function () { try { return localStorage.getItem('tst_token') || ''; } catch (e) { return ''; } })();
  var painting = false;

  function startMs() { return new Date(START + 'T00:00:00+08:00').getTime(); }
  function dayNo() { return Math.floor((Date.now() - startMs()) / 86400000) + 1; }
  function phase() {
    var n = dayNo();
    for (var i = 0; i < PHASES.length; i++) if (n >= PHASES[i].from && n <= PHASES[i].to) return { key: PHASES[i].key, name: PHASES[i].name, day: n, from: PHASES[i].from, to: PHASES[i].to };
    return { key: n < 1 ? 'pending' : 'closed', name: n < 1 ? '尚未开始' : '活动已结束', day: n, from: 0, to: 0 };
  }
  function dateOf(day) {
    var d = new Date(startMs() + (day - 1) * 86400000);
    var m = d.getMonth() + 1, dd = d.getDate();
    return (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  }
  function phaseText() {
    var p = phase();
    var out = '今天 ' + dateOf(p.day) + ' · 活动第 ' + p.day + ' 天';
    if (p.key === 'pending') return out + ' · 活动未开始，12-20 开启预热';
    if (p.key === 'closed') return out + ' · 全部阶段已结束';
    var cur = PHASES.filter(function (x) { return x.key === p.key; })[0];
    out += ' · ' + p.name;
    var next = PHASES[PHASES.indexOf(cur) + 1];
    if (next) out += ' · 距' + next.name + ' ' + (next.from - p.day) + ' 天（' + dateOf(next.from) + ' 起）';
    return out;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function when(sec) {
    var d = new Date(sec * 1000);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function authHeaders(withJson) {
    var h = {};
    if (withJson) h['Content-Type'] = 'application/json';
    if (TOKEN) h.Authorization = 'Bearer ' + TOKEN;
    try { var k = localStorage.getItem(KEY_STORE) || ''; if (k) h['x-tst-key'] = k; } catch (e) {}
    return h;
  }

  function paintLive() {
    if (painting) return;
    var strip = document.getElementById('expoStage');
    if (!strip) return;
    painting = true;
    try {
      var box = document.getElementById('expoLive');
      if (!box) {
        box = document.createElement('p');
        box.id = 'expoLive';
        box.style.cssText = 'font-size:12.5px;color:var(--text-secondary);margin:8px 0 0;';
        strip.parentNode.insertBefore(box, strip.nextSibling);
      }
      var txt = phaseText() + '（按北京时间计算，跳零点自动进入下一阶段）';
      if (box.textContent !== txt) box.textContent = txt;
    } finally { painting = false; }
  }

  function ensureTab() {
    var t = document.getElementById('expoAdminTab');
    if (t && t.style.display === 'none') t.style.display = '';
  }

  function renderAdmin() {
    var body = document.getElementById('expoBody');
    if (!body) return;
    var p = phase();
    body.innerHTML = ''
      + '<div class="card ecard"><h3>审核台</h3>'
      + '<p>优先使用登录账号权限；账号未在管理员白名单内时，填写服务端密钥（x-tst-key）。密钥保存在本机浏览器，可点「清除密钥」移除。</p>'
      + '<p id="gtWho" style="font-size:12.5px;color:var(--text-secondary);margin:0 0 10px;">' + (TOKEN ? '当前状态：已登录官网账号' : '当前状态：未登录官网账号') + ' · 当前阶段：' + p.name + '（第 ' + p.day + ' 天）</p>'
      + '<div class="efield"><label>服务端密钥（可选）</label><input id="gtKey" type="password" placeholder="留空则使用登录账号权限"></div>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">'
      + '<select id="gtSt" style="font-family:inherit;font-size:13px;padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);">'
      + '<option value="pending">待审核</option><option value="live">已通过</option><option value="rejected">已退回</option></select>'
      + '<button class="btn" type="button" id="gtLoad">读取列表</button>'
      + '<button class="btn" type="button" id="gtForget">清除密钥</button>'
      + '<span id="gtMsg" style="font-size:12.5px;color:var(--text-secondary);"></span></div></div>'
      + '<div id="gtList"></div>';
    var inp = document.getElementById('gtKey');
    try { inp.value = localStorage.getItem(KEY_STORE) || ''; } catch (e) {}
    document.getElementById('gtLoad').onclick = load;
    document.getElementById('gtForget').onclick = function () {
      try { localStorage.removeItem(KEY_STORE); } catch (e) {}
      inp.value = '';
      document.getElementById('gtMsg').textContent = '本机密钥已清除。';
    };
    inp.addEventListener('change', function () {
      try { if (inp.value.trim()) localStorage.setItem(KEY_STORE, inp.value.trim()); else localStorage.removeItem(KEY_STORE); } catch (e) {}
    });
    document.getElementById('gtSt').onchange = load;
    load();
  }

  function load() {
    var msg = document.getElementById('gtMsg');
    var box = document.getElementById('gtList');
    if (!msg || !box) return;
    var st = document.getElementById('gtSt').value;
    msg.textContent = '读取中。';
    var inp = document.getElementById('gtKey');
    try { if (inp && inp.value.trim()) localStorage.setItem(KEY_STORE, inp.value.trim()); } catch (e) {}
    fetch(API + 'admin?st=' + st, { headers: authHeaders(false), cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'bad_json' }; }); })
      .then(function (d) {
        if (!d || !d.ok) {
          box.innerHTML = '';
          if (d && d.error === 'forbidden') msg.textContent = '当前账号未通过管理员校验。可在上方填写服务端密钥后重新读取。';
          else msg.textContent = '读取失败：' + ((d && d.error) || '未知错误') + '。';
          return;
        }
        var list = d.list || [];
        msg.textContent = '共 ' + list.length + ' 项。' + (d.who && d.who !== 'key' ? '审核人 ' + d.who : '');
        if (!list.length) { box.innerHTML = '<div class="card ecard"><p>该状态下没有作品。</p></div>'; return; }
        box.innerHTML = list.map(function (w) {
          var imgs = '';
          for (var i = 0; i < w.shots; i++) imgs += '<img src="/api/expo/img?id=' + encodeURIComponent(w.id) + '&n=' + i + '" alt="">';
          return '<div class="card ecard" data-id="' + esc(w.id) + '">'
            + '<h3>' + esc(w.name) + '</h3>'
            + '<p>' + esc(w.cat) + ' · 游戏 ID ' + esc(w.gid) + ' · 坐标 ' + esc(w.coord) + ' · 票数 ' + w.votes + ' · 投稿人 ' + esc(w.owner) + ' · ' + when(w.createdAt) + '</p>'
            + '<p style="white-space:pre-wrap;">' + esc(w.intro) + '</p>'
            + '<div class="ecaro">' + imgs + '</div>'
            + (w.video ? '<p>视频：<a href="' + esc(w.video) + '" target="_blank" rel="noopener">' + esc(w.video) + '</a></p>' : '')
            + '<div class="escores">'
            + '<input placeholder="创意 0-100" data-k="0" value="' + (w.scores[0] || '') + '">'
            + '<input placeholder="实用 0-100" data-k="1" value="' + (w.scores[1] || '') + '">'
            + '<input placeholder="完成 0-100" data-k="2" value="' + (w.scores[2] || '') + '">'
            + '<input placeholder="展示 0-100" data-k="3" value="' + (w.scores[3] || '') + '">'
            + '</div>'
            + '<div class="efield"><input class="gtReason" placeholder="退回原因（退回时必填，4 字以上）" maxlength="200"></div>'
            + '<div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="btn" type="button" data-act="pass">通过并计分</button>'
            + '<button class="btn" type="button" data-act="reject">退回</button></div></div>';
        }).join('');
        Array.prototype.forEach.call(box.querySelectorAll('.card[data-id]'), function (c) {
          Array.prototype.forEach.call(c.querySelectorAll('[data-act]'), function (btn) {
            btn.onclick = function () {
              var scores = [0, 0, 0, 0];
              Array.prototype.forEach.call(c.querySelectorAll('.escores input'), function (i) { scores[Number(i.getAttribute('data-k'))] = Number(i.value || 0); });
              var reason = (c.querySelector('.gtReason').value || '').trim();
              var act = btn.getAttribute('data-act');
              btn.disabled = true;
              fetch(API + 'admin', { method: 'POST', headers: authHeaders(true), cache: 'no-store', body: JSON.stringify({ op: 'review', id: c.getAttribute('data-id'), decision: act, note: reason, scores: scores }) })
                .then(function (r) { return r.json(); }).then(function (res) {
                  btn.disabled = false;
                  if (res && res.ok) { msg.textContent = act === 'pass' ? ('已通过，管理评分 ' + res.score + '。') : (res.final ? '已退回，该作品已用尽重投资格。' : '已退回，投稿人可修改后重投一次。'); load(); return; }
                  var map = { need_reason: '退回需填写原因，且不少于 4 字。', forbidden: '无审核权限。', not_found: '作品不存在。', bad_decision: '操作无效。' };
                  msg.textContent = map[(res && res.error) || ''] || ('操作未成功：' + ((res && res.error) || '未知错误'));
                });
            };
          });
        });
      })
      .catch(function () { msg.textContent = '网络中断，读取失败。'; });
  }

  function gateVote(e) {
    var p = phase();
    if (p.key === 'vote' || p.key === 'closed') return;
    var b = e.target.closest && e.target.closest('#expoVote');
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    var tip = document.getElementById('expoVoteTip');
    if (!tip) {
      tip = document.createElement('p');
      tip.id = 'expoVoteTip';
      tip.style.cssText = 'font-size:12.5px;color:#b4530a;margin:8px 0 0;';
      var strip = document.getElementById('expoStage');
      if (strip) strip.parentNode.insertBefore(tip, strip.nextSibling);
    }
    tip.textContent = '投票尚未开放，开放时间 ' + dateOf(9) + ' 00:00（展示与投票阶段）。';
  }

  function boot() {
    try {
      if (document.getElementById('expoAdminTab')) { ensureTab(); paintLive(); }
      var tabs = document.getElementById('expoTabs');
      if (tabs && !tabs.getAttribute('data-gt')) {
        tabs.setAttribute('data-gt', '1');
        tabs.addEventListener('click', function (e) {
          var b = e.target.closest('[data-tab]');
          if (!b || b.getAttribute('data-tab') !== 'admin') return;
          e.stopPropagation();
          e.preventDefault();
          Array.prototype.forEach.call(tabs.querySelectorAll('[data-tab]'), function (x) { x.classList.remove('active'); });
          b.classList.add('active');
          renderAdmin();
        }, true);
      }
      var body = document.getElementById('expoBody');
      if (body && !body.getAttribute('data-gt')) {
        body.setAttribute('data-gt', '1');
        body.addEventListener('click', gateVote, true);
      }
      var page = document.getElementById('expo');
      if (page && !page.getAttribute('data-gt-watch')) {
        page.setAttribute('data-gt-watch', '1');
        var busy = false;
        new MutationObserver(function () {
          if (busy) return;
          busy = true;
          setTimeout(function () { busy = false; ensureTab(); paintLive(); }, 120);
        }).observe(page, { childList: true, subtree: true });
      }
      setInterval(paintLive, 60000);
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
