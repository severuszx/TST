/* 机械博览会：以站内页面形式注入主站外壳（同字体、同导航、同卡片样式） */
(function () {
  'use strict';
  if (window.__tstExpo) return;
  window.__tstExpo = 1;

  var API = '/api/expo/';
  var TOKEN = '';
  try { TOKEN = localStorage.getItem('tst_token') || ''; } catch (e) {}
  var CATS = ['产线', '传动', '列车', '载具', '实用机器', '奇观'];
  var START = '2026-12-20';
  var STAGES = [
    { name: '预热公告', from: 1, to: 1 },
    { name: '官网投稿', from: 2, to: 6 },
    { name: '审核与实地核查', from: 7, to: 8 },
    { name: '展示与投票', from: 9, to: 14 },
    { name: '统计结算', from: 15, to: 15 },
    { name: '发奖与公示', from: 16, to: 18 }
  ];
  var st = { tab: 'intro', me: '', admin: false };
  var origSwitch = window.switchPage;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function api(path, opt) {
    opt = opt || {};
    var h = { 'Content-Type': 'application/json' };
    if (TOKEN) h['Authorization'] = 'Bearer ' + TOKEN;
    return fetch(API + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'bad_json' }; }); });
  }
  function dayNo() {
    var s = new Date(START + 'T00:00:00+08:00').getTime();
    return Math.floor((Date.now() - s) / 86400000) + 1;
  }
  function curStage() {
    var n = dayNo();
    for (var i = 0; i < STAGES.length; i++) if (n >= STAGES[i].from && n <= STAGES[i].to) return i;
    return n < 1 ? 0 : STAGES.length;
  }
  function when(sec) {
    var d = new Date(sec * 1000);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function note(sel, text) {
    var n = document.querySelector(sel);
    if (n) n.textContent = text;
  }

  var root = document.createElement('section');
  root.className = 'page';
  root.id = 'expo';
  root.innerHTML = ''
    + '<div class="container">'
    + '<div class="section-title">机械博览会</div>'
    + '<p class="expo-lead">网易基岩版 TST 山头，仅限机械动力及相关系列作品。投稿、审核、展示、投票、排行与公示在本页完成，游戏内只做实地核查与手动发奖。</p>'
    + '<div class="expo-stage" id="expoStage"></div>'
    + '<div class="expo-tabs" id="expoTabs">'
    + '<button class="btn" type="button" data-tab="intro">活动说明</button>'
    + '<button class="btn" type="button" data-tab="works">参赛作品</button>'
    + '<button class="btn" type="button" data-tab="submit">我要投稿</button>'
    + '<button class="btn" type="button" data-tab="mine">我的投稿</button>'
    + '<button class="btn" type="button" data-tab="rank">结算榜</button>'
    + '<button class="btn" type="button" data-tab="admin" style="display:none;" id="expoAdminTab">审核台</button>'
    + '</div>'
    + '<div id="expoBody"></div>'
    + '</div>';

  var css = document.createElement('style');
  css.textContent = ''
    + '#expo .expo-lead{font-size:13.5px;line-height:1.85;color:var(--text-secondary);margin:0 0 14px;}'
    + '#expo .expo-stage{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;}'
    + '#expo .expo-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;}'
    + '#expo .expo-tabs .btn.on{background:var(--accent);color:#fff;border-color:var(--accent);}'
    + '#expo .ecard{margin-bottom:14px;}'
    + '#expo .ecard h3{margin:0 0 8px;font-size:15px;}'
    + '#expo .ecard p{font-size:13.5px;line-height:1.9;color:var(--text-secondary);margin:0 0 10px;}'
    + '#expo .ecard p:last-child{margin:0;}'
    + '#expo .egrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;}'
    + '#expo .ework{border:1px solid var(--border);border-radius:10px;overflow:hidden;background:var(--card);cursor:pointer;}'
    + '#expo .ework img{width:100%;height:132px;object-fit:cover;display:block;background:var(--hover);}'
    + '#expo .ework .b{padding:9px 11px 11px;}'
    + '#expo .ework .n{font-size:13.5px;font-weight:600;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '#expo .ework .m{font-size:12px;color:var(--text-secondary);display:flex;gap:8px;flex-wrap:wrap;}'
    + '#expo .efield{margin-bottom:12px;}'
    + '#expo .efield label{display:block;font-size:13px;margin-bottom:5px;}'
    + '#expo .efield input,#expo .efield select,#expo .efield textarea{width:100%;box-sizing:border-box;font-family:inherit;font-size:13.5px;padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);}'
    + '#expo .efield textarea{min-height:104px;resize:vertical;line-height:1.75;}'
    + '#expo .efield .h{font-size:12px;color:var(--text-secondary);margin-top:4px;}'
    + '#expo .eshots{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;}'
    + '#expo .eshots img{width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--border);}'
    + '#expo .echk{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.7;margin-bottom:10px;}'
    + '#expo .est{font-size:12px;padding:1px 8px;border-radius:999px;border:1px solid currentColor;}'
    + '#expo .erow{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:13.5px;}'
    + '#expo .erow .no{width:24px;text-align:center;color:var(--text-secondary);}'
    + '#expo .erow .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
    + '#expo .erow .vv{text-align:right;color:var(--text-secondary);font-size:12.5px;white-space:nowrap;}'
    + '#expo .erow .tt{text-align:right;font-weight:600;width:52px;}'
    + '#expo .escores{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0;}'
    + '#expo .escores input{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);font-family:inherit;font-size:12.5px;}'
    + '#expo .ecaro{display:flex;gap:8px;overflow-x:auto;margin:8px 0 12px;}'
    + '#expo .ecaro img{height:170px;border-radius:8px;border:1px solid var(--border);}';
  document.head.appendChild(css);

  var firstPage = document.querySelector('.page');
  if (firstPage && firstPage.parentNode) firstPage.parentNode.insertBefore(root, firstPage.nextSibling);
  else document.body.appendChild(root);

  function nav() {
    var mainNav = document.getElementById('mainNav');
    var more = document.getElementById('navMore');
    if (mainNav && !mainNav.querySelector('[data-nav="expo"]')) {
      var b = document.createElement('button');
      b.className = 'nav-link';
      b.setAttribute('data-nav', 'expo');
      b.type = 'button';
      b.textContent = '机械博览会';
      b.onclick = function () { go('expo'); };
      if (more && more.parentNode === mainNav) mainNav.insertBefore(b, more);
      else mainNav.appendChild(b);
    }
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="expo"]')) {
      var c = document.createElement('button');
      c.className = 'nav-link';
      c.setAttribute('data-nav', 'expo');
      c.type = 'button';
      c.textContent = '机械博览会';
      c.onclick = function () { go('expo'); };
      mm.appendChild(c);
    }
  }

  function go(pid) {
    if (typeof origSwitch === 'function') {
      try { origSwitch(pid); } catch (e) {}
    } else {
      Array.prototype.forEach.call(document.querySelectorAll('.page'), function (p) { p.classList.remove('active'); });
      root.classList.add('active');
    }
    Array.prototype.forEach.call(document.querySelectorAll('.nav-link'), function (b) { b.classList.toggle('active', b.getAttribute('data-nav') === pid); });
    if (pid === 'expo') {
      root.classList.add('active');
      document.title = '机械博览会 - The Slow Tide';
      var mm = document.getElementById('navMore');
      if (mm) mm.classList.remove('open');
      if (location.hash.indexOf('#expo') !== 0) {
        try { history.replaceState(null, '', '#expo'); } catch (e) { location.hash = 'expo'; }
      }
      paintStage();
      show(st.tab);
    } else {
      root.classList.remove('active');
      if (location.hash.indexOf('#expo') === 0) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    }
  }

  if (typeof origSwitch === 'function') {
    window.switchPage = function (pid) {
      root.classList.remove('active');
      var r = origSwitch.apply(window, arguments);
      if (pid === 'expo') { go('expo'); return r; }
      return r;
    };
  }

  function paintStage() {
    var cur = curStage();
    var n = dayNo();
    document.getElementById('expoStage').innerHTML = STAGES.map(function (s, i) {
      return '<span class="x-tag ' + (i === cur ? 'live' : 'off') + '">第' + s.from + '-' + s.to + '天 · ' + s.name + '</span>';
    }).join('') + '<span class="x-tag ' + (cur === 0 ? 'live' : 'off') + '">活动第 ' + (n < 1 ? 1 : n) + ' 天</span>';
  }

  function body() { return document.getElementById('expoBody'); }

  function pIntro() {
    body().innerHTML = ''
      + '<div class="card ecard"><h3>参赛范围</h3>'
      + '<p>必须使用机械动力（Create）相关内容，包含自动化产线（加工、分拣、包装、农场）、传动结构（齿轮、轴承、风车、水车、蒸汽机）、列车与轨道系统、载具与飞行器、实用机器（刷石、采矿、熔炼、物流）、奇观与整活机械。</p>'
      + '<p>不予受理：纯红石或纯命令方块作品、卡服与高频机关、盗用他人图片、冒名投稿、未实际建在本服务器内的作品。</p></div>'
      + '<div class="card ecard"><h3>评分与奖池</h3>'
      + '<p>人气票数占 60%，管理组评分占 40%。管理评分四项：创意 30%、实用 30%、完成度 20%、展示效果 20%。总分 = 票数排名分 × 0.6 + 管理评分 × 0.4。</p>'
      + '<p>金币奖池共 25,000：第 1 名 12,000，第 2 名 6,000，第 3 名 3,000，第 4 至 5 名各 1,500，第 6 名 500，第 7 至 8 名各 250。</p>'
      + '<p>称号：第 1 名「机械博览会之星」，第 2 名「机械大师」，第 3 名「博览会工匠」，第 4 至 5 名「优秀机械师」，第 6 至 8 名「博览会机械师」，人气第一「最受欢迎机械」。全部过审投稿者另得参与奖 500 金币与称号「博览会机械师」。</p>'
      + '<p>奖池拆分：入围奖池 40% 由全部过审投稿者平分（不足 3 人并入优胜池），优胜奖池 40% 由总分前 10 按比例分配，人气奖池 20% 归票数第 1 名。</p></div>'
      + '<div class="card ecard"><h3>投稿与审核</h3>'
      + '<p>投稿在本页完成，需登录官网账号。网易基岩版无法与官网指令联动，游戏 ID 由投稿人手动填写，管理组按坐标进服传送核对机器是否存在、是否本人作品、是否违规或卡服、是否与简介一致。</p>'
      + '<p>审核结果分为通过与退回。退回需写明原因，投稿人可修改后重投一次；重投仍不合格则不再进入展示。</p></div>'
      + '<div class="card ecard"><h3>投票规则</h3>'
      + '<p>仅官网登录账号可投。每个账号每日 3 票，同一作品每日限 1 票，次日 0 点重置。同一 IP 每日上限 24 票，超出后当日不再计入。投票记录留存后台，可查账号、作品、时间与 IP。</p>'
      + '<p>刷票、买票、多账号互投一经确认，取消该作品资格并从榜单移除。</p></div>';
  }

  function pWorks() {
    body().innerHTML = ''
      + '<div class="card ecard" id="expoDetail" style="display:none;"></div>'
      + '<div class="card ecard" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">'
      + '<select id="expoCat" style="font-family:inherit;font-size:13px;padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);">'
      + '<option value="">全部分类</option>' + CATS.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('') + '</select>'
      + '<select id="expoSort" style="font-family:inherit;font-size:13px;padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);">'
      + '<option value="hot">按票数</option><option value="new">按最新</option></select>'
      + '<span id="expoLeft" style="font-size:12.5px;color:var(--text-secondary);"></span></div>'
      + '<div id="expoGrid" class="egrid"></div>'
      + '<div id="expoEmpty" class="card ecard" style="display:none;"><p>当前筛选条件下没有已通过审核的作品。</p></div>';
    document.getElementById('expoCat').onchange = loadWorks;
    document.getElementById('expoSort').onchange = loadWorks;
    loadWorks();
  }

  function loadWorks() {
    var cat = (document.getElementById('expoCat') || {}).value || '';
    var sort = (document.getElementById('expoSort') || {}).value || 'hot';
    api('list?cat=' + encodeURIComponent(cat) + '&sort=' + sort).then(function (d) {
      var grid = document.getElementById('expoGrid');
      var empty = document.getElementById('expoEmpty');
      if (!d || !d.ok) {
        grid.innerHTML = '';
        empty.style.display = 'block';
        empty.querySelector('p').textContent = '作品列表读取失败，接口返回 ' + ((d && d.error) || '未知错误') + '。';
        return;
      }
      var list = d.list || [];
      note('#expoLeft', st.me ? ('今日剩余 ' + (d.left || 0) + ' 票') : '登录后可投票');
      if (!list.length) { grid.innerHTML = ''; empty.style.display = 'block'; empty.querySelector('p').textContent = '当前筛选条件下没有已通过审核的作品。'; return; }
      empty.style.display = 'none';
      grid.innerHTML = list.map(function (w) {
        return '<div class="ework" data-id="' + esc(w.id) + '">'
          + '<img src="/api/expo/img?id=' + encodeURIComponent(w.id) + '&n=0" alt="' + esc(w.name) + '">'
          + '<div class="b"><div class="n">' + esc(w.name) + '</div>'
          + '<div class="m"><span>' + esc(w.cat) + '</span><span>' + esc(w.gid) + '</span><b>' + w.votes + ' 票</b></div></div></div>';
      }).join('');
      Array.prototype.forEach.call(grid.querySelectorAll('.ework'), function (n) {
        n.onclick = function () { detail(n.getAttribute('data-id')); };
      });
    });
  }

  function detail(id) {
    api('detail?id=' + encodeURIComponent(id)).then(function (d) {
      if (!d || !d.ok) { alert('作品信息读取失败'); return; }
      var w = d.work, box = document.getElementById('expoDetail');
      var imgs = '';
      for (var i = 0; i < w.shots; i++) imgs += '<img src="/api/expo/img?id=' + encodeURIComponent(w.id) + '&n=' + i + '" alt="">';
      box.style.display = 'block';
      box.innerHTML = '<h3>' + esc(w.name) + '</h3>'
        + '<p>' + esc(w.cat) + ' · 游戏 ID ' + esc(w.gid) + ' · 坐标 ' + esc(w.coord) + (w.visit ? ' · 允许参观' : '') + '</p>'
        + (imgs ? '<div class="ecaro">' + imgs + '</div>' : '')
        + '<p style="white-space:pre-wrap;">' + esc(w.intro) + '</p>'
        + (w.video ? '<p>视频：<a href="' + esc(w.video) + '" target="_blank" rel="noopener">' + esc(w.video) + '</a></p>' : '')
        + '<p>当前票数 ' + w.votes + '</p>'
        + '<div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="btn" type="button" id="expoClose">关闭</button>'
        + (st.me ? '<button class="btn" type="button" id="expoVote">投一票</button>' : '<a class="btn" href="/login">登录后投票</a>') + '</div>';
      document.getElementById('expoClose').onclick = function () { box.style.display = 'none'; };
      var vb = document.getElementById('expoVote');
      if (vb) vb.onclick = function () {
        api('vote', { method: 'POST', body: { id: w.id } }).then(function (r) {
          if (r && r.ok) { alert('已投出 1 票，今日剩余 ' + r.left + ' 票。'); box.style.display = 'none'; loadWorks(); return; }
          var map = { login_required: '请先登录官网账号。', quota: '今日 3 票已用完，次日 0 点重置。', voted_today: '该作品今日已投过，明日可再投。', ip_limit: '当前网络今日票数已达上限，明日恢复。', not_found: '该作品不在展示状态。' };
          alert(map[(r && r.error) || ''] || '投票未成功。');
        });
      };
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function pSubmit() {
    body().innerHTML = ''
      + '<div class="card ecard"><h3>投稿表单</h3>'
      + '<p>提交后进入待审核。审核期由管理组按坐标进服核查，通过后自动出现在「参赛作品」并开放投票。</p>'
      + '<div class="efield"><label>作品名称</label><input id="expoName" maxlength="40" placeholder="例：全自动铁傀儡农场"></div>'
      + '<div class="efield"><label>游戏 ID</label><input id="expoGid" maxlength="24" placeholder="网易基岩版内显示的玩家名"><div class="h">手动填写，管理组按此名在服务器内核对。</div></div>'
      + '<div class="efield"><label>作品分类</label><select id="expoCatIn">' + CATS.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('') + '</select></div>'
      + '<div class="efield"><label>游戏内坐标</label><input id="expoCoord" maxlength="40" placeholder="例：主城 1280 64 -420"><div class="h">坐标需与实际位置一致，核查按此传送。</div></div>'
      + '<div class="efield"><label>简介</label><textarea id="expoIntro" maxlength="300" placeholder="说明结构原理、产能或用途、搭建耗时、材料来源。100 至 300 字。"></textarea><div class="h" id="expoCount">0 / 300，最少 100 字。</div></div>'
      + '<div class="efield"><label>截图（1 至 5 张）</label><input id="expoShots" type="file" accept="image/*" multiple><div class="h">单张压缩后不超过 1.4 MB，长边超过 1280 像素自动缩放。</div><div class="eshots" id="expoPrev"></div></div>'
      + '<div class="efield"><label>视频链接（选填）</label><input id="expoVideo" maxlength="200" placeholder="https://"></div>'
      + '<label class="echk"><input type="checkbox" id="expoVisit"> 允许其他玩家到现场参观</label>'
      + '<label class="echk"><input type="checkbox" id="expoAgree"> 同意作品在官网公开展示，并接受审核结果</label>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;"><button class="btn" type="button" id="expoPost">提交审核</button><span id="expoMsg" style="font-size:12.5px;color:var(--text-secondary);"></span></div></div>';

    var shots = [];
    document.getElementById('expoIntro').oninput = function () {
      var n = this.value.trim().length;
      document.getElementById('expoCount').textContent = n + ' / 300，' + (n < 100 ? '还差 ' + (100 - n) + ' 字。' : '长度符合要求。');
    };
    document.getElementById('expoShots').onchange = function () {
      var files = Array.prototype.slice.call(this.files || []).slice(0, 5);
      shots = [];
      document.getElementById('expoPrev').innerHTML = '';
      files.forEach(function (f) {
        var rd = new FileReader();
        rd.onload = function () {
          var im = new Image();
          im.onload = function () {
            var max = 1280, w = im.width, h = im.height, s = Math.max(w, h);
            if (s > max) { w = Math.round(w * max / s); h = Math.round(h * max / s); }
            var cv = document.createElement('canvas');
            cv.width = w; cv.height = h;
            cv.getContext('2d').drawImage(im, 0, 0, w, h);
            var data = cv.toDataURL('image/jpeg', 0.78);
            shots.push(data);
            var g = document.createElement('img');
            g.src = data;
            document.getElementById('expoPrev').appendChild(g);
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(f);
      });
    };
    document.getElementById('expoPost').onclick = function () {
      var btn = this;
      if (!st.me) { document.getElementById('expoMsg').textContent = '请先登录官网账号再投稿。'; return; }
      var b = {
        name: document.getElementById('expoName').value.trim(),
        gid: document.getElementById('expoGid').value.trim(),
        cat: document.getElementById('expoCatIn').value,
        coord: document.getElementById('expoCoord').value.trim(),
        intro: document.getElementById('expoIntro').value.trim(),
        video: document.getElementById('expoVideo').value.trim(),
        visit: document.getElementById('expoVisit').checked,
        agree: document.getElementById('expoAgree').checked,
        shots: shots
      };
      var msg = document.getElementById('expoMsg');
      if (b.name.length < 2) { msg.textContent = '作品名称至少 2 个字。'; return; }
      if (!b.gid) { msg.textContent = '请填写游戏 ID。'; return; }
      if (!b.coord) { msg.textContent = '请填写游戏内坐标。'; return; }
      if (b.intro.length < 100) { msg.textContent = '简介至少 100 字，当前 ' + b.intro.length + ' 字。'; return; }
      if (!shots.length) { msg.textContent = '请至少上传 1 张截图。'; return; }
      if (!b.agree) { msg.textContent = '需勾选同意公开展示与审核结果。'; return; }
      btn.disabled = true;
      msg.textContent = '正在提交，图片较多时耗时较长。';
      api('submit', { method: 'POST', body: b }).then(function (d) {
        btn.disabled = false;
        if (d && d.ok) { msg.textContent = '已提交，编号 ' + d.id + '，状态为待审核。'; return; }
        var map = { login_required: '登录状态已失效，请重新登录。', bad_intro: '简介需 100 至 300 字。', no_shot: '请至少上传 1 张截图。', need_agree: '需勾选同意公开展示与审核结果。', dup: '同名作品已通过审核，请更换名称。', pending: '同名作品正在审核，等待结果即可。', no_storage: '图片存储未配置，暂时无法接收截图。', img_too_big: '有截图超过 1.4 MB，请压缩后重试。' };
        msg.textContent = map[(d && d.error) || ''] || ('提交失败：' + ((d && d.error) || '未知错误'));
      }, function () {
        btn.disabled = false;
        msg.textContent = '提交请求未到达服务器，请检查网络后重试。';
      });
    };
  }

  function pMine() {
    if (!st.me) {
      body().innerHTML = '<div class="card ecard"><p>未登录。登录后可在此查看审核状态、退回原因与票数。</p><a class="btn" href="/login">前往登录</a></div>';
      return;
    }
    body().innerHTML = '<div class="card ecard"><p>读取中。</p></div>';
    api('mine').then(function (d) {
      if (!d || !d.ok) { body().innerHTML = '<div class="card ecard"><p>读取失败：' + esc((d && d.error) || '未知错误') + '</p></div>'; return; }
      var list = d.list || [];
      if (!list.length) { body().innerHTML = '<div class="card ecard"><p>尚无投稿。切换到「我要投稿」提交第一件作品。</p></div>'; return; }
      var map = { pending: '待审核', live: '已通过', rejected: '已退回' };
      var tone = { pending: 'off', live: 'live', rejected: 'off' };
      body().innerHTML = list.map(function (w) {
        return '<div class="card ecard"><h3>' + esc(w.name) + ' <span class="x-tag ' + (tone[w.status] || 'off') + ' est">' + (map[w.status] || esc(w.status)) + '</span></h3>'
          + '<p>' + esc(w.cat) + ' · ' + esc(w.gid) + ' · ' + esc(w.coord) + ' · ' + w.votes + ' 票</p>'
          + (w.status === 'rejected' && w.reason ? '<p style="color:#b91c1c;">退回原因：' + esc(w.reason) + '</p>' : '') + '</div>';
      }).join('');
    });
  }

  function pRank() {
    body().innerHTML = '<div class="card ecard"><h3>结算榜</h3><div id="expoRank"><p>读取中。</p></div></div>';
    api('rank').then(function (d) {
      var box = document.getElementById('expoRank');
      if (!d || !d.ok) { box.innerHTML = '<p>读取失败：' + esc((d && d.error) || '未知错误') + '</p>'; return; }
      var list = d.list || [];
      if (!list.length) { box.innerHTML = '<p>还没有通过审核的作品，榜单在展示阶段开始后有内容。</p>'; return; }
      box.innerHTML = list.map(function (r, i) {
        return '<div class="erow"><span class="no">' + (i + 1) + '</span>'
          + '<span class="nm">' + esc(r.name) + ' · ' + esc(r.cat) + '</span>'
          + '<span class="vv">' + r.votes + ' 票</span>'
          + '<span class="vv">' + (r.scored ? ('评分 ' + r.admin) : '待评分') + '</span>'
          + '<span class="tt">' + r.total + '</span></div>';
      }).join('') + '<p style="margin:10px 0 0;">总分 = 票数排名分 × 0.6 + 管理评分 × 0.4。</p>';
    });
  }

  function pAdmin() {
    body().innerHTML = ''
      + '<div class="card ecard"><h3>审核台</h3>'
      + '<p>凭据优先取当前登录账号的管理权限；若账号未被识别为管理员，可填入服务端密钥。凭据仅保存在本标签页。</p>'
      + '<div class="efield"><label>服务端密钥（可选）</label><input id="expoKey" type="password" placeholder="留空则使用登录账号权限"></div>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">'
      + '<select id="expoSt" style="font-family:inherit;font-size:13px;padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);">'
      + '<option value="pending">待审核</option><option value="live">已通过</option><option value="rejected">已退回</option></select>'
      + '<button class="btn" type="button" id="expoLoad">读取列表</button>'
      + '<span id="expoAdminMsg" style="font-size:12.5px;color:var(--text-secondary);"></span></div></div>'
      + '<div id="expoAdminList"></div>';
    document.getElementById('expoLoad').onclick = loadAdmin;
    loadAdmin();
  }

  function loadAdmin() {
    var stSel = document.getElementById('expoSt').value;
    var key = (document.getElementById('expoKey').value || '').trim();
    var h = { 'Content-Type': 'application/json' };
    if (TOKEN) h['Authorization'] = 'Bearer ' + TOKEN;
    if (key) h['x-tst-key'] = key;
    var msg = document.getElementById('expoAdminMsg');
    msg.textContent = '读取中。';
    fetch(API + 'admin?st=' + stSel, { headers: h, cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) {
        msg.textContent = (d && d.error === 'forbidden') ? '当前账号无审核权限，请填入服务端密钥或改用管理员账号登录。' : ('读取失败：' + ((d && d.error) || '未知错误'));
        document.getElementById('expoAdminList').innerHTML = '';
        return;
      }
      var list = d.list || [];
      msg.textContent = '共 ' + list.length + ' 项。';
      var box = document.getElementById('expoAdminList');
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
          + '<div class="efield"><input class="expoReason" placeholder="退回原因（退回时必填，4 字以上）" maxlength="200"></div>'
          + '<div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="btn" type="button" data-act="pass">通过并计分</button>'
          + '<button class="btn" type="button" data-act="reject">退回</button></div></div>';
      }).join('');
      Array.prototype.forEach.call(box.querySelectorAll('.card[data-id]'), function (c) {
        var id = c.getAttribute('data-id');
        Array.prototype.forEach.call(c.querySelectorAll('[data-act]'), function (btn) {
          btn.onclick = function () {
            var scores = [0, 0, 0, 0];
            Array.prototype.forEach.call(c.querySelectorAll('.escores input'), function (inp) {
              scores[Number(inp.getAttribute('data-k'))] = Number(inp.value || 0);
            });
            var note = (c.querySelector('.expoReason').value || '').trim();
            var k2 = (document.getElementById('expoKey').value || '').trim();
            var h2 = { 'Content-Type': 'application/json' };
            if (TOKEN) h2['Authorization'] = 'Bearer ' + TOKEN;
            if (k2) h2['x-tst-key'] = k2;
            btn.disabled = true;
            fetch(API + 'admin', { method: 'POST', headers: h2, cache: 'no-store', body: JSON.stringify({ op: 'review', id: id, decision: btn.getAttribute('data-act'), note: note, scores: scores }) })
              .then(function (r) { return r.json(); }).then(function (d) {
                btn.disabled = false;
                if (d && d.ok) { alert(btn.getAttribute('data-act') === 'pass' ? ('已通过，管理评分 ' + d.score) : '已退回。'); loadAdmin(); return; }
                var map = { need_reason: '退回必须填写原因，且不少于 4 字。', forbidden: '凭据无权限。', not_found: '作品不存在。' };
                alert(map[(d && d.error) || ''] || '操作未成功。');
              });
          };
        });
      });
    });
  }

  var RENDER = { intro: pIntro, works: pWorks, submit: pSubmit, mine: pMine, rank: pRank, admin: pAdmin };

  function show(tab) {
    st.tab = tab;
    Array.prototype.forEach.call(document.querySelectorAll('#expoTabs [data-tab]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === tab);
    });
    if (RENDER[tab]) RENDER[tab]();
  }

  document.getElementById('expoTabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (!b) return;
    show(b.getAttribute('data-tab'));
  });

  function identity() {
    if (!TOKEN) return;
    fetch('https://theslowtidefk.pages.dev/api/me', { headers: { Authorization: 'Bearer ' + TOKEN } }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) {
        st.me = d.nickname || (d.email || '').split('@')[0] || '已登录';
        var role = String(d.role || '').toLowerCase();
        st.admin = !!(d.admin || d.is_admin || role === 'admin' || role === 'owner' || Number(d.level || 0) >= 9);
        if (st.admin) { var t = document.getElementById('expoAdminTab'); if (t) t.style.display = ''; }
      }
    }).catch(function () {});
  }

  function boot() {
    nav();
    paintStage();
    identity();
    if (location.hash.indexOf('#expo') === 0) go('expo');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 900);
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#expo') === 0) go('expo');
  });
})();
