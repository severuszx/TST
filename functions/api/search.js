// 站内搜索：先检索站内条目，再让模型用命中条目作答
const AXI = 'https://theslowtidefk.pages.dev/api/axi';
const GATE = 'tst-axi-9f2c';
const DATA = 'https://theslowtide.pages.dev/api/data?sdv=20261217';

const SECTIONS = [
  ['/', '首页', '服务器状态 在线人数 TPS 延迟 公告 进入服务器 IP 端口 版本'],
  ['/join', '进服指南', '怎么进服 客户端 下载 安装 地址 端口 基岩版 手机 电脑'],
  ['/download', '客户端下载', '安卓 客户端 安装包 版本 更新 检查更新 apk'],
  ['/launcher', '启动器', '启动器 Windows 安卓 下载 安装'],
  ['/announcement', '公告', '公告 通知 维护 更新 活动 停服 补偿'],
  ['/notice', '通知', '通知 提醒 变动'],
  ['/wiki', 'Wiki', 'Wiki 词条 玩法 机制 教程 合成 指令 圈地 传送'],
  ['/rules', '服务器公约', '规则 公约 违规 处罚 封禁 申诉 举报'],
  ['/plugins', '插件说明', '插件 功能 菜单 领地 经济 商店 传送 任务'],
  ['/faq', '常见问题', '问题 报错 进不去 卡顿 掉线 延迟 白屏 闪退'],
  ['/account', '账号', '注册 登录 密码 找回 改名 绑定 邮箱'],
  ['/profile', '个人主页', '头像 昵称 资料 战绩 足迹'],
  ['/posts', '帖子', '帖子 社区 发帖 回复 评论区'],
  ['/events', '活动赛事', '活动 赛事 比赛 报名 竞速 奖励'],
  ['/support', '帮助与反馈', '客服 反馈 工单 申诉 联系 管理员'],
  ['/about', '关于', '关于 TST The Slow Tide 团队 介绍 联系'],
  ['/privacy', '隐私政策', '隐私 数据 收集 使用'],
  ['/terms', '用户协议', '协议 条款 责任 账号'],
  ['/changelog', '更新日志', '更新 版本 日志 修复 改动'],
  ['/status', '运行状态', '状态 在线 离线 维护 TPS 延迟'],
  ['/search', '站内搜索', '搜索 查找 找东西 AI 提问'],
  ['/login', '登录', '登录 账号 密码 验证'],
  ['/register', '注册', '注册 新账号 创建'],
  ['/leaderboard', '排行榜', '排行 榜单 在线时长 贡献']
];

const SYN = {
  '进服': ['进入', '加入', '连接', '地址', 'ip', '端口', '服务器'],
  '卡': ['卡顿', '掉帧', '延迟', 'lag'],
  '掉线': ['断线', '踢出', '断开'],
  '规则': ['公约', '违规', '处罚'],
  '金币': ['经济', '商店', '钱'],
  '领地': ['圈地', '保护', '区块'],
  '更新': ['版本', '升级', '安装包', 'apk'],
  '手机': ['安卓', 'android', '基岩']
};

const HOT = ['怎么进服', '客户端在哪下载', '公约怎么规定的', '领地怎么圈', '最近有什么活动', '掉线怎么办'];

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { t: now, n: 0 };
  if (now - rec.t > 60000) { rec.t = now; rec.n = 0; }
  rec.n += 1;
  hits.set(ip, rec);
  return rec.n > 20;
}

function expand(q) {
  const out = [q];
  Object.keys(SYN).forEach(function (k) {
    if (q.indexOf(k) >= 0) out.push.apply(out, SYN[k]);
  });
  return out;
}

const STOP = ['怎么','什么','么办','么样','如何','在哪','哪里','可以','是否','有什','最近','一下','我们','你们','他们','请问','咋办','为啥','为什','怎样','这个','那个','哪些','了吗','么回','回事'];

function grams(q) {
  const s = q.toLowerCase().replace(/[\s，。？！,.?!：:、；;“”'\"()（）]/g, '');
  const out = [];
  for (let i = 0; i < s.length - 1; i++) {
    const g = s.slice(i, i + 2);
    if (STOP.indexOf(g) < 0) out.push(g);
  }
  if (!out.length) out.push(s.slice(0, 2));
  return out;
}

function evaluate(item, gs, syns) {
  const t = item.title.toLowerCase();
  const b = (item.text || '').toLowerCase();
  let n = 0, bonus = 0;
  gs.forEach(function (g) {
    if (t.indexOf(g) >= 0) { n += 1; bonus += 3; }
    else if (b.indexOf(g) >= 0) { n += 1; }
  });
  syns.forEach(function (s) {
    if (t.indexOf(s) >= 0) { n += 0.5; bonus += 1; }
    else if (b.indexOf(s) >= 0) { n += 0.5; }
  });
  return { n: n, score: n * 10 + bonus };
}

async function candidates() {
  const list = SECTIONS.map(function (r) {
    return { url: r[0], title: r[1], text: r[2] };
  });
  try {
    const r = await fetch(DATA, { headers: { 'user-agent': 'TST-Search' } });
    const d = await r.json();
    (d.announcements || []).slice(0, 30).forEach(function (a) {
      if (!a || !a.title) return;
      if (String(a.id || '').indexOf('hist:') === 0) return;
      if (String(a.title).indexOf('hist:') === 0) return;
      if (/java/i.test(a.title + ' ' + String(a.content || '').slice(0, 200))) return;
      list.push({
        url: '/announcement?a=' + encodeURIComponent(a.id),
        title: '公告 · ' + a.title,
        text: (a.content || '') + ' ' + (a.date || '')
      });
    });
  } catch (e) {}
  return list;
}

async function ask(sys, q) {
  const r = await fetch(AXI, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-tst-gate': GATE },
    body: JSON.stringify({ sys: sys, messages: [{ role: 'user', content: q }] })
  });
  const d = await r.json();
  return d.reply || (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || '';
}

export async function onRequest(context) {
  const { request } = context;
  const json = function (o, code) {
    return new Response(JSON.stringify(o), {
      status: code || 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  };
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  if (q.length < 2) return json({ ok: false, error: '关键词至少 2 个字', hot: HOT }, 400);
  if (limited(ip)) return json({ ok: false, error: '请求过于频繁，请 1 分钟后重试', hot: HOT }, 429);

  const gs = grams(q);
  const syns = expand(q.toLowerCase()).filter(function (t) { return t.length > 1 && gs.indexOf(t) < 0; });
  const need = 0.5;
  const all = await candidates();
  const found = all.map(function (it) {
    const e = evaluate(it, gs, syns);
    return { url: it.url, title: it.title, text: it.text, n: e.n, s: e.score };
  }).filter(function (it) { return it.n >= need; })
    .sort(function (a, b) { return b.s - a.s; })
    .slice(0, 5);

  let answer = '';
  if (found.length) {
    const sys = '你是 The Slow Tide（TST，我的世界基岩版服务器）官网的站内搜索助手。'
      + '只依据下面给出的站内条目回答，不编造未写明的内容，不承诺时间与补偿，不提及已下架内容。'
      + '回答控制在 3 句以内，直接给结论与下一步操作，不用口语化语气词。\n\n站内条目：\n'
      + found.map(function (f) { return '- ' + f.title + '（' + f.url + '）：' + f.text.slice(0, 160); }).join('\n');
    try { answer = (await ask(sys, q)).trim(); } catch (e) { answer = ''; }
  }

  return json({
    ok: true,
    q: q,
    answer: answer,
    hits: found.map(function (f) { return { url: f.url, title: f.title, text: f.text.slice(0, 120) }; }),
    hot: HOT
  });
}
