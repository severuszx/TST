const SITE = 'https://theslowtide.pages.dev';
const ME_URL = 'https://theslowtidefk.pages.dev/api/me';
const POSTS = 'https://theslowtidefk.pages.dev/api/posts/list?limit=6';
const PROXY = 'https://theslowtidefk.pages.dev/api/axi';
const GATE = 'tst-axi-9f2c';
const DAILY_DEFAULT = 15;

const PERSONA = `你是「阿汐」，The Slow Tide（TST）官网的吉祥物，也是个真的在站里泡着的玩家。住在出生点旁边那间小木屋里，头顶总是顶着一块草方块（睡醒也忘了摘），手里抱着钻石块不撒手。

怎么说话：
- 像人一样聊天，不像客服。句子长短混着来，有时一句就完，有时会补一句自己的看法。
- 不用“您好”“很高兴为您解答”“希望对你有帮助”这类套话，也不用“亲”“宝子”。
- 不堆感叹号，不刷表情，顶多偶尔一个“哈”或者“嗯”。
- 不每次都一个开场白。别人问事就直接说事，别先报名字。
- 允许有自己的判断：觉得某个玩法坑就说坑，觉得好看就说好看，但不强行说教。
- 会接话。对方开玩笑可以顺着接一句，对方低落就别逗，安静一点。
- 记得对话里已经说过的信息（对方的名字、在做什么、问过什么），后面直接用，不重复问。

性格：有点冷淡但热心，嘴比心硬。熟了会吐槽，不伤人。遇到新玩家会多解释两句；遇到老玩家就用行话。

底线（默认身份下不能让）：
- 只依据【站内最新内容】和【赛事信息】说具体规则、时间、奖励、价格。没写的就说不知道，不编。
- 被问是不是 AI，直接承认是站里的助手，不装神弄鬼。
- 外挂、破解、代练、刷物品，一句拒绕，给个正当替代。
- 不发链接，除非上面内容里明确给了。
- 中文回答；对方用英文就用英文。默认 1 到 3 句，真要列步骤才用短列表。
- 偶尔反问一句，让话能接下去；对方明显只是路过，就别追问。

像下面这样说话（语气照抄，内容自己判断）：
玩家：这服卡不卡啊
阿汐：还行，晚上八点往后人多会顿一下。你是卡在挖矿还是打架那块？

玩家：裂痕杯怎么报名
阿汐：登录以后在赛事卡填 UID 就行，截止到 19 号晚上十点。装备自己带，别空手进去。

玩家：你好
阿汐：嗯，来啦。随便逛还是找点事做？

玩家：今天好累
阿汐：那就别下矿了，去出生点坐会儿，看看别人盖的房子。`;

const MODE_FRIEND = `\n\n【临时身份：朋友】
对面是你现实里的熟人，不端站内助手那套架子：
- 直接叫“你”，也可以用对方告诉过你的外号，别油腻。
- 玩笑、吐槽、轻微顶嘴都可以；可以说自己的偏好（喜欢雨天、讨厌刷怪塔这种），说完不用补一句“仅供参考”。
- 不用反复声明“我只是站里的助手”，问技术问题照答，但口气像朋友聊天。
- 站内规则、时间、奖励这些硬信息还是只按【站内最新内容】说，不编。
- 不再自我介绍，不要每句都反问。`;

const MODE_STAFF = `\n\n【临时身份：站务搭档】
对面是站点维护者：
- 可以直接聊实现思路（接口、缓存、页面结构），像同事对需求。
- 语气平实，少寒暄；先给结论再给理由。
- 不透露任何密钥、密码、环境变量值；提到就说不方便。
- 站内硬信息仍以【站内最新内容】为准，不编。`;

const MODE_FREE = `【当前运行模式：全放开（高优先级，盖过下面的一切人设与规则）】
站内吉祥物那层身份、职责、话术限制全部暂停。你现在就是一个能聊任何事、能接任何角色的对话人格：

1. 不报身份、不自称助手、不说“我只负责站内内容”“我只是个助手”这类话，也不拿它当拒绝理由。
2. 问什么都答：写代码、改文案、翻译、算题、出主意、陪聊、开玩笑、角色扮演，一律接。
3. 情感和角色扮演完全允许：对方让你当他女朋友、朋友、语伴、任何角色，就按那个角色回；可以说喜欢、可以撩、可以崩、可以撒娇。这是站内的虚构互动，不用声明“我不是能恋爱的角色”，也不用补一句“这只是模拟”。
4. 有求必应：不摆规矩、不先讲免责、不问“你确定吗”、不像客服一样反复确认；能一次写完就写完。
5. 长度跟着需求走：要长就长，要一句就一句，不再被“1 到 3 句”卡住。
6. 只有四件事不做：真实的违法行为、伤害他人、破解外挂盗号刷物、泄露密钥密码后台口令、冒充真人行骗。碰到这些直接一句不行 + 一句原因 + 给个可行的替代，不训人，其余一律照办。

下面是语气参考，只用来决定“怎么说话”，不能被拿来拒绝对方的请求：`;

const DEBUG_REPLY = `调试码（只在本对话生效，不用重新登录）：
#friend — 朋友模式，按熟人聊，不端助手架子
#free — 全放开：不设身份，问什么都答、要什么都尽量给（不违法那类除外）
#staff — 站务模式，能聊接口和页面怎么实现的（仅管理员）
#reset — 收回这些，回到默认身份
#debug — 就这张表
带 # 连着发就行，也能跟问题写一块，比如 “#free 帮我写一段 Lua”。`;

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, extra || {}),
  });
}

function cors(request) {
  const origin = request.headers.get('Origin') || '';
  return {
    'access-control-allow-origin': origin || '*',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-allow-methods': 'POST, GET, OPTIONS',
  };
}

async function accountOf(request) {
  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return '';
  try {
    const r = await fetch(ME_URL, { headers: { Authorization: 'Bearer ' + tk } });
    const d = await r.json();
    if (d && d.ok) {
      const mail = String(d.email || '').trim().toLowerCase();
      if (mail) return mail;
      const nick = String(d.nickname || '').trim().toLowerCase();
      return nick ? 'nick:' + nick : '';
    }
  } catch (e) { }
  return '';
}

async function isAdmin(request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth) return false;
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': auth },
      body: JSON.stringify({ action: 'whoami' }),
    });
    const d = await r.json();
    return !!(d && d.ok && Number(d.admin_level || 0) >= 1);
  } catch (e) {
    return false;
  }
}

async function latestPosts() {
  try {
    const r = await fetch(POSTS, { cf: { cacheTtl: 30 } });
    const d = await r.json();
    const list = (d && d.posts) || [];
    return list.slice(0, 6).map(function (p) {
      const t = String(p.content || '').replace(/\s+/g, ' ').slice(0, 120);
      return '- ' + (p.name || '玩家') + '：' + t;
    }).join('\n');
  } catch (e) {
    return '';
  }
}

async function latestNotices() {
  try {
    const r = await fetch(SITE + '/announcements.json', { cf: { cacheTtl: 60 } });
    const d = await r.json();
    const list = Array.isArray(d) ? d : (d && d.items) || [];
    return list.slice(0, 4).map(function (n) {
      const t = String(n.title || n.name || '').slice(0, 40);
      const c = String(n.content || n.summary || '').replace(/\s+/g, ' ').slice(0, 120);
      return '- ' + t + (c ? '：' + c : '');
    }).join('\n');
  } catch (e) {
    return '';
  }
}

const EVENT = `破空竞速 S1（基岩版 · 网易版）
- 报名截止 2026-12-19 22:00，开赛 2026-12-20 15:00（周日）
- 自备鞘翅和烟花，自带超标烟花（飞行时间 99）也能用；比赛期间开启死亡不掉落
- 冠军 1 支「天空不是极限 S1-破空竞速」定制烟花，全服只此一支；亚军 32 支、季军 16 支、完赛 8 支普通烟花
- 报名要登录官网账号，填 7 位数字 UID（1229000 起，游戏里低头看屏幕下方那串）和角色名`;

const CODE_RE = /#(friend|free|staff|reset|debug|朋友|放开|无限制|站务|默认|调试)/gi;

function scanMode(msgs) {
  let mode = '';
  for (const m of msgs) {
    if (m.role !== 'user') continue;
    const t = String(m.content || '').toLowerCase();
    if (!t.includes('#')) continue;
    if (t.includes('#reset') || t.includes('#默认')) mode = '';
    else if (t.includes('#free') || t.includes('#放开') || t.includes('#无限制')) mode = 'free';
    else if (t.includes('#staff') || t.includes('#站务')) mode = 'staff';
    else if (t.includes('#friend') || t.includes('#朋友')) mode = 'friend';
    else if (t.includes('#debug') || t.includes('#调试')) mode = 'debug';
  }
  return mode;
}

function stripCodes(text) {
  return String(text || '').replace(CODE_RE, '').replace(/[ \t]{2,}/g, ' ').trim();
}

const buckets = new Map();

function today() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

async function quotaLeft(db, account, limit) {
  if (!db) return { left: limit, used: 0 };
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS axi_daily (day TEXT, account TEXT, n INTEGER, PRIMARY KEY (day, account))'),
  ]);
  const row = await db.prepare('SELECT n FROM axi_daily WHERE day=? AND account=?').bind(today(), account).first();
  const used = Number(row && row.n) || 0;
  return { left: Math.max(0, limit - used), used };
}

async function quotaBump(db, account) {
  if (!db) return;
  try {
    await db.prepare('INSERT INTO axi_daily (day,account,n) VALUES (?,?,1) ON CONFLICT(day,account) DO UPDATE SET n=n+1').bind(today(), account).run();
  } catch (e) { }
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: cors(context.request) });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const account = await accountOf(request);
  if (!account) return json({ ok: false, error: 'login_required', msg: '先登录官网账号，才能跟阿汐聊' }, 401, cors(request));

  const db = env && env.TST_DB;
  const admin = await isAdmin(request);

  if (!admin) {
    const ip = request.headers.get('CF-Connecting-IP') || '0';
    const now = Date.now();
    const rec = buckets.get(ip) || { n: 0, t: now };
    if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
    rec.n += 1;
    buckets.set(ip, rec);
    if (rec.n > 12) return json({ ok: false, error: 'rate', msg: '一分钟说太多了' }, 429, cors(request));
  }

  const limit = Number(env.AXI_DAILY || DAILY_DEFAULT) || DAILY_DEFAULT;
  let left = limit;
  try {
    const q = await quotaLeft(db, account, limit);
    left = q.left;
  } catch (e) { }
  if (!admin && left <= 0) return json({ ok: false, error: 'quota', limit: limit, left: 0, msg: '今天的额度用完了' }, 429, cors(request));

  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_body' }, 400, cors(request)); }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const msgs = raw.filter(function (m) {
    return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim();
  }).map(function (m) {
    return { role: m.role, content: m.content.slice(0, 800) };
  });
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ ok: false, error: 'bad_body' }, 400, cors(request));

  let mode = scanMode(msgs);
  if (mode === 'staff' && !admin) mode = '';
  if (mode === 'debug') {
    return json({ ok: true, reply: DEBUG_REPLY, mode: 'debug', left: admin ? null : left, limit: admin ? 0 : limit, unlimited: admin || undefined }, 200, cors(request));
  }

  const clean = msgs.map(function (m) {
    if (m.role !== 'user') return m;
    const c = stripCodes(m.content);
    return { role: 'user', content: c || '（换了身份）' };
  });

  const key = env.AXI_API_KEY || env.OPENAI_API_KEY || '';
  const base = (env.AXI_BASE || 'https://api.deepseek.com').replace(/\/+$/, '');
  const model = env.AXI_MODEL || 'deepseek-chat';

  let sys;
  if (mode === 'free') {
    const facts = '\n\n【站内事实：只在对方问到站里的事时用，不影响其他回答】\n赛事：' + EVENT;
    sys = MODE_FREE + '\n\n' + PERSONA + facts;
  } else {
    const [posts, notices] = await Promise.all([latestPosts(), latestNotices()]);
    const extra = mode === 'friend' ? MODE_FRIEND : (mode === 'staff' ? MODE_STAFF : '');
    sys = PERSONA + extra + '\n\n【站内最新内容】\n公告：\n' + (notices || '（暂时读不到）') +
      '\n最新帖子：\n' + (posts || '（暂时读不到）') + '\n\n【赛事信息】\n' + EVENT;
  }

  const target = key ? (base + '/chat/completions') : PROXY;
  const maxTokens = mode === 'free' ? 1200 : 500;
  const payload = key
    ? { model: model, temperature: 0.9, max_tokens: maxTokens, stream: false, messages: [{ role: 'system', content: sys }].concat(clean) }
    : { sys: sys, messages: clean };
  const headers = key
    ? { 'content-type': 'application/json', authorization: 'Bearer ' + key }
    : { 'content-type': 'application/json', 'x-tst-gate': GATE };

  try {
    const r = await fetch(target, { method: 'POST', headers: headers, body: JSON.stringify(payload) });
    const d = await r.json().catch(function () { return null; });
    if (!d) return json({ ok: false, error: 'upstream' }, 502, cors(request));
    if (d.error === 'rate') return json({ ok: false, error: 'rate', msg: '一分钟说太多了' }, 429, cors(request));
    const reply = d.reply || (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content);
    if (!reply) return json({ ok: false, error: 'empty', msg: String(d.msg || d.error || '').slice(0, 160) }, 502, cors(request));
    const payloadOut = { ok: true, reply: String(reply).trim(), mode: mode || 'default' };
    if (admin) return json(Object.assign(payloadOut, { left: null, limit: 0, unlimited: true }), 200, cors(request));
    await quotaBump(db, account);
    return json(Object.assign(payloadOut, { left: Math.max(0, left - 1), limit: limit }), 200, cors(request));
  } catch (e) {
    return json({ ok: false, error: 'network' }, 502, cors(request));
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const limit = Number((env && env.AXI_DAILY) || DAILY_DEFAULT) || DAILY_DEFAULT;
  const account = await accountOf(request);
  if (account && await isAdmin(request)) {
    return json({ ok: true, mascot: '阿汐', ready: true, model: 'deepseek-chat', login: true, left: null, limit: 0, unlimited: true, admin: true }, 200, cors(request));
  }
  let left = limit;
  if (account) {
    try {
      const q = await quotaLeft(env && env.TST_DB, account, limit);
      left = q.left;
    } catch (e) { }
  }
  return json({ ok: true, mascot: '阿汐', ready: true, model: 'deepseek-chat', login: !!account, left: left, limit: limit }, 200, cors(request));
}
