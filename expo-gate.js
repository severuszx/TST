/* 博览会：阶段实时计算；不设独立导航，仅从「赛事活动」进入 */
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
    out += ' · ' + p.name;
    var cur = PHASES.filter(function (x) { return x.key === p.key; })[0];
    var next = PHASES[PHASES.indexOf(cur) + 1];
    if (next) out += ' · 距' + next.name + ' ' + (next.from - p.day) + ' 天（' + dateOf(next.from) + ' 起）';
    return out;
  }

  function stripNav() {
    var nodes = document.querySelectorAll('.nav-link[data-nav="expo"], #moreMenu [data-nav="expo"]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
    var drawer = document.getElementById('tstDrawer');
    if (drawer) {
      var bs = drawer.querySelectorAll('.list button');
      for (var j = 0; j < bs.length; j++) {
        if ((bs[j].textContent || '').trim() === '机械博览会') bs[j].parentNode.removeChild(bs[j]);
      }
    }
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

  function hideAdminTab() {
    var t = document.getElementById('expoAdminTab');
    if (t && t.style.display !== 'none') t.style.display = 'none';
  }

  function adminEntry() {
    var strip = document.getElementById('expoStage');
    if (!strip) return;
    var has = false;
    try { has = !!localStorage.getItem('tst_token'); } catch (e) {}
    var box = document.getElementById('expoAdminEntry');
    if (!has) { if (box && box.parentNode) box.parentNode.removeChild(box); return; }
    if (box) return;
    box = document.createElement('p');
    box.id = 'expoAdminEntry';
    box.style.cssText = 'font-size:12.5px;margin:8px 0 0;';
    var a = document.createElement('a');
    a.href = '/?p=admin';
    a.textContent = '投稿审核入口：管理后台 · 机械博览会';
    a.style.cssText = 'color:var(--accent,#52525b);text-decoration:underline;';
    box.appendChild(a);
    strip.parentNode.insertBefore(box, strip.nextSibling);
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
      if (document.getElementById('expoAdminTab')) { hideAdminTab(); paintLive(); adminEntry(); }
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
          setTimeout(function () { busy = false; hideAdminTab(); paintLive(); adminEntry(); }, 120);
        }).observe(page, { childList: true, subtree: true });
      }
      setInterval(paintLive, 60000);
    } catch (e) {}
  }

  stripNav();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  [300, 900, 1500, 2600, 4000].forEach(function (ms) { setTimeout(stripNav, ms); });
  window.addEventListener('load', function () { boot(); stripNav(); });
})();
