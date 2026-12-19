// 搜索联想：输入即返回，带命中类型与跳转目标
// items 保留纯字符串（老调用方兼容），sug 为结构化结果
const DATA = 'https://theslowtide.pages.dev/api/data?sdv=20261218';

const PAGES = [
  { w: '首页', page: 'home', kw: '服务器状态 在线人数 tps 延迟 进服 地址 端口' },
  { w: '公告', page: 'notice', kw: '公告 通知 维护 停服 更新 补偿 活动预告' },
  { w: '服务器动态', page: 'feed', kw: '动态 新鲜事 截图 进展' },
  { w: '玩家投票', page: 'vote', kw: '投票 活动 想要什么活动 意见' },
  { w: '赛事活动', page: 'event', kw: '活动 赛事 比赛 报名 竞速 奖励 排行' },
  { w: '兑换码', page: 'cdkey', kw: '兑换码 cdkey 礼包 领取' },
  { w: '服务器赞助', page: 'sponsor', kw: '赞助 支持 名单 感谢' },
  { w: '工具', page: 'tools', kw: '工具 json base64 地图画 生成器' },
  { w: '聊天室', page: 'chat', kw: '聊天 聊天室 说话 群聊' },
  { w: '服务器面板', page: 'panel', kw: '面板 状态 在线 tps 延迟 重启' },
  { w: '玩家公约', page: 'rule', kw: '规则 公约 违规 处罚 封禁 申诉 举报' },
  { w: '客户端下载', page: 'download', kw: '下载 客户端 安装包 apk 安卓 手机 版本 更新' },
  { w: '个人主页', page: 'profile', kw: '个人主页 头像 昵称 资料 战绩 绑定 账号' },
  { w: '插件说明', page: 'plugins', kw: '插件 功能 领地 经济 商店 传送 任务 菜单' },
  { w: '隐私政策', page: 'privacy', kw: '隐私 数据 收集' },
  { w: '交易条款', page: 'shopterms', kw: '交易 条款 商城 退款' },
  { w: '服务器 Wiki', page: 'wiki', kw: 'wiki 词条 玩法 机制 教程 合成 指令 圈地' },
];

const ROUTES = [
  { w: '站内搜索', href: '/search', kw: '搜索 查找 提问 问阿汐 找不到' },
  { w: '登录账号', href: '/login', kw: '登录 注册 密码 找回 邮箱 账号' },
  { w: '客户端下载', href: '/dl/theslowtide-beta.apk', kw: '下载 apk 安卓 安装包 最新版' },
];

const ASK = [
  '怎么进服', '客户端在哪下载', '服务器地址和端口', '手机能玩吗', '基岩版怎么安装',
  '公约怎么规定的', '领地怎么圈', '领地维护费怎么算', '最近有什么活动', '掉线怎么办',
  '卡顿怎么调', '账号密码怎么找回', '版本怎么更新', '管理团队怎么联系', '怎么举报违规'
];

// 公告标题只缓存 5 分钟，避免每次输入都打一次数据接口
let annCache = { at: 0, list: [] };

function grams(q) {
  const s = q.toLowerCase().replace(/[\s，。？！,.?!：:、；;“”"'()（）]/g, '');
  const out = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  if (!out.length && s) out.push(s);
  return out;
}

function score(text, q, gs) {
  const t = String(text || '').toLowerCase();
  const hit = t.indexOf(q);
  if (hit === 0) return 20;
  if (hit > 0) return 12;
  let n = 0;
  for (let i = 0; i < gs.length; i++) if (t.indexOf(gs[i]) >= 0) n += 2;
  return n;
}

async function announcements() {
  const t = Date.now();
  if (t - annCache.at < 300000) return annCache.list;
  try {
    const r = await fetch(DATA, { headers: { 'user-agent': 'TST-Suggest' } });
    const d = await r.json();
    const list = (d.announcements || []).map(function (a) {
      const title = String((a && a.title) || '').replace(/\s+/g, ' ').trim();
      if (title.length < 4) return null;
      if (title.indexOf('hist:') >= 0) return null;
      if (/^java/i.test(title)) return null;
      if (/测试|沙盒|debug/i.test(title)) return null;
      return title.slice(0, 24);
    }).filter(Boolean).slice(0, 40);
    annCache = { at: t, list: list };
    return list;
  } catch (e) {
    return annCache.list;
  }
}

export async function onRequest(context) {
  const { request } = context;
  const send = function (o) {
    return new Response(JSON.stringify(o), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=30',
        'access-control-allow-origin': '*',
      },
    });
  };

  const q = ((new URL(request.url)).searchParams.get('q') || '').trim().toLowerCase().slice(0, 40);
  const hot = ASK.slice(0, 6).map(function (w) {
    return { w: w, kind: '问句', href: '/search?q=' + encodeURIComponent(w) };
  });

  if (q.length < 1) return send({ ok: true, items: ASK.slice(0, 6), sug: hot });

  const gs = grams(q);
  const pool = [];
  PAGES.forEach(function (p) { pool.push({ w: p.w, kind: '页面', page: p.page, text: p.w + ' ' + p.kw }); });
  ROUTES.forEach(function (p) { pool.push({ w: p.w, kind: '页面', href: p.href, text: p.w + ' ' + p.kw }); });
  ASK.forEach(function (a) {
    pool.push({ w: a, kind: '问句', href: '/search?q=' + encodeURIComponent(a), text: a });
  });
  (await announcements()).forEach(function (t) {
    pool.push({ w: t, kind: '公告', page: 'notice', text: t });
  });

  const seen = Object.create(null);
  const sug = pool.map(function (it) {
    return { it: it, s: score(it.text, q, gs) };
  }).filter(function (x) {
    if (x.s <= 0) return false;
    const k = x.it.kind + '|' + x.it.w.toLowerCase();
    if (seen[k]) return false;
    seen[k] = 1;
    return true;
  }).sort(function (a, b) {
    if (b.s !== a.s) return b.s - a.s;
    const rank = { '页面': 0, '公告': 1, '问句': 2 };
    return (rank[a.it.kind] || 9) - (rank[b.it.kind] || 9);
  }).slice(0, 8).map(function (x) { return x.it; });

  return send({
    ok: true,
    q: q,
    items: sug.map(function (x) { return x.w; }),
    sug: sug,
  });
}
