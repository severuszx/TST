/* 赛事页卡片：机械博览会只从「赛事活动」进入，页面本体由 expo-page.js 注入 */
(function () {
  'use strict';

  var URL = '/#expo';
  var START = new Date('2026-12-20T00:00:00+08:00').getTime();

  function dateOf(day) {
    var d = new Date(START + (day - 1) * 86400000);
    var m = d.getMonth() + 1, dd = d.getDate();
    return (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  }
  function dayNo() {
    return Math.floor((Date.now() - START) / 86400000) + 1;
  }
  function phase(n) {
    if (n < 1) return { text: '尚未开始', tone: 'off' };
    if (n === 1) return { text: '预热公告', tone: 'on' };
    if (n <= 6) return { text: '投稿进行中', tone: 'on' };
    if (n <= 8) return { text: '审核与实地核查', tone: 'on' };
    if (n <= 14) return { text: '展示与投票', tone: 'on' };
    if (n === 15) return { text: '统计结算', tone: 'on' };
    if (n <= 18) return { text: '发奖与公示', tone: 'on' };
    return { text: '已结束', tone: 'off' };
  }

  function eventCard() {
    var sec = document.getElementById('event');
    if (!sec) return;
    var n = dayNo();
    var ph = phase(n);
    var card = sec.querySelector('[data-expo-card]');
    if (!card) {
      var box = sec.querySelector('.container');
      if (!box) return;
      card = document.createElement('div');
      card.className = 'card';
      card.setAttribute('data-expo-card', '1');
      card.style.marginTop = '14px';
      var anchor = box.querySelector('.section-title');
      if (anchor && anchor.nextSibling) box.insertBefore(card, anchor.nextSibling);
      else box.insertBefore(card, box.firstChild);
    }
    var tail = n < 1
      ? '活动自 2026 年 12 月 20 日启动。'
      : (n > 18 ? '活动已结束，作品与获奖名单保留在活动页。' : '当前为活动第 ' + n + ' 天。');
    card.innerHTML = ''
      + '<h3>机械博览会 <span class="x-tag ' + ph.tone + '">' + ph.text + '</span></h3>'
      + '<div class="x-meta"><span class="t">网易基岩版 TST 山头 · 仅限机械动力（Create）及相关作品</span></div>'
      + '<div class="content">作品范围：自动化产线（加工、分拣、包装、农场）、传动结构（齿轮、轴承、风车、水车、蒸汽机）、列车与轨道系统、载具与飞行器、实用机器（刷石、采矿、熔炼、物流）、奇观与整活机械。纯红石或纯命令方块作品、卡服与高频机关、盗用图片与冒名投稿不予受理。</div>'
      + '<div class="x-facts">'
      + '<div><b>投稿</b><span>' + dateOf(2) + ' 至 ' + dateOf(6) + '，登录官网账号在活动页填写作品信息并上传截图 1 至 5 张。</span></div>'
      + '<div><b>审核</b><span>' + dateOf(7) + ' 至 ' + dateOf(8) + '，后台审核与进服实地核查同时进行，退回后可修改重投一次。</span></div>'
      + '<div><b>投票</b><span>' + dateOf(9) + ' 至 ' + dateOf(14) + '，仅登录账号可投，每日 3 票，同一作品每日限 1 票。</span></div>'
      + '<div><b>发奖</b><span>' + dateOf(16) + ' 至 ' + dateOf(18) + '，游戏内发放金币与称号，官网同期公示。</span></div>'
      + '<div><b>奖池</b><span>金币 25,000 分列第 1 至 8 名，另设称号与参与奖，评分与奖池明细见活动页。</span></div>'
      + '</div>'
      + '<div style="margin-top:12px;"><a class="btn btn-primary" href="' + URL + '">进入机械博览会</a></div>'
      + '<div style="margin-top:10px;font-size:12.5px;color:var(--text-secondary);">' + tail + '</div>';
  }

  function stripNav() {
    var sel = '.nav-link[data-nav="expo"]';
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.parentNode) n.parentNode.removeChild(n);
    }
    var drawer = document.getElementById('tstDrawer');
    if (drawer) {
      var bs = drawer.querySelectorAll('.list button');
      for (var j = 0; j < bs.length; j++) {
        if ((bs[j].textContent || '').trim() === '机械博览会') bs[j].parentNode.removeChild(bs[j]);
      }
    }
  }

  function run() { stripNav(); eventCard(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  [200, 900, 1500, 2600, 4000].forEach(function (ms) { setTimeout(run, ms); });
  window.addEventListener('load', run);
})();
