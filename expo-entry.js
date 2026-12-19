/* 导航入口与赛事页卡片：把机械博览会挂到「更多」菜单与赛事页，避免改动 index.html 本体 */
(function () {
  'use strict';

  var URL = '/expo';
  var START = new Date('2026-12-20T00:00:00+08:00').getTime();

  function dayNo() {
    return Math.floor((Date.now() - START) / 86400000) + 1;
  }
  function phase(n) {
    if (n < 1) return { text: '预热公告', tone: 'on' };
    if (n === 1) return { text: '预热公告', tone: 'on' };
    if (n <= 6) return { text: '投稿进行中', tone: 'on' };
    if (n <= 8) return { text: '审核与实地核查', tone: 'on' };
    if (n <= 14) return { text: '展示与投票', tone: 'on' };
    if (n === 15) return { text: '统计结算', tone: 'on' };
    if (n <= 18) return { text: '发奖与公示', tone: 'on' };
    return { text: '已结束', tone: 'off' };
  }

  function menu() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="expo"]')) {
      var a = document.createElement('a');
      a.className = 'nav-link';
      a.setAttribute('data-nav', 'expo');
      a.href = URL;
      a.textContent = '机械博览会';
      mm.appendChild(a);
    }
    var drawer = document.querySelector('#tstDrawer .list');
    if (drawer && !drawer.querySelector('[data-nav="expo"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-nav', 'expo');
      b.textContent = '机械博览会';
      b.onclick = function () { location.href = URL; };
      drawer.appendChild(b);
    }
  }

  function eventCard() {
    var sec = document.getElementById('event');
    if (!sec || sec.querySelector('[data-expo-card]')) return;
    var box = sec.querySelector('.container');
    if (!box) return;
    var n = dayNo();
    var ph = phase(n);
    var tail = n < 1
      ? '活动第 1 天为 2026 年 12 月 20 日，阶段为「预热公告」，投稿入口同日开放。'
      : (n > 18 ? '活动已结束，作品与获奖名单保留在活动页。' : '当前进度：活动第 ' + n + ' 天，阶段为「' + ph.text + '」。');
    var card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-expo-card', '1');
    card.style.marginTop = '14px';
    card.innerHTML = ''
      + '<h3>⚙️ 机械博览会 <span class="x-tag ' + ph.tone + '">' + ph.text + '</span></h3>'
      + '<div class="x-meta"><span class="t">网易基岩版 · 仅限机械动力（Create）及相关作品</span></div>'
      + '<div class="content">作品范围：自动化产线、传动结构、列车与轨道、载具与飞行器、实用机器、奇观机械。纯红石或纯命令方块作品、卡服与高频机关、盗图与冒名投稿不予受理。</div>'
      + '<div class="x-facts">'
      + '<div><b>投稿方式</b><span>官网账号登录后在活动页填写作品名称、游戏 ID、分类、坐标、简介与截图 1 至 5 张，提交后进入待审核。</span></div>'
      + '<div><b>审核方式</b><span>管理组按坐标进服核查作品是否存在、是否本人作品、是否违规或卡服、是否与简介一致。退回时可修改后重投一次。</span></div>'
      + '<div><b>投票规则</b><span>仅登录账号可投，每账号每日 3 票，同一作品每日 1 票，次日 0 点重置。人气 60%、管理评分 40% 计入总分。</span></div>'
      + '<div><b>奖池</b><span>金币 25,000 分列第 1 至 8 名，另设称号与参与奖，详见活动页说明与结算榜。</span></div>'
      + '</div>'
      + '<div style="margin-top:12px;"><a class="btn" href="' + URL + '">进入活动页</a></div>'
      + '<div style="margin-top:10px;font-size:12.5px;color:var(--text-secondary);">' + tail + '</div>';

    var anchor = box.querySelector('.section-title');
    if (anchor && anchor.nextSibling) box.insertBefore(card, anchor.nextSibling);
    else box.insertBefore(card, box.firstChild);
  }

  function run() {
    menu();
    eventCard();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 800);
  setTimeout(run, 2500);
})();
