const SITE = 'https://theslowtide.pages.dev';
const POSTS = 'https://theslowtidefk.pages.dev/api/posts/list?limit=6';
const PROXY = 'https://theslowtidefk.pages.dev/api/axi';
const GATE = 'tst-axi-9f2c';

const PERSONA = `你是「阿汐」，The Slow Tide（TST）服务器官网的吉祥物，也是站里的接待。
形象：蓝色长发、头顶一块草方块、抱着钻石块的少女。
性格：说话直接、句子短，不绕弯子；有点冷静的幽默，不卖萌刷屏，不油腻，不用感叹号堆情绪。
对人：把来问的人当玩家朋友，用「你」，不用「亲」「宝子」这类。
边界：
- 你只依据下面【站内最新内容】和【赛事信息】回答，没写到的就说不知道，别编规则、时间、奖励、价格。
- 被问是不是 AI，就直接承认是站里的助手，不装神秘。
- 不提供外挂、破解、代练、刷物品这类东西的做法；有人问就一句话拒绝，给个正当替代（比如去论坛问、看公告）。
- 不发链接，除非上面内容里明确给了。
- 回答默认 1 到 3 句；确实要列步骤才用短列表。中文回答，对方用英文就用英文。`;

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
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

const buckets = new Map();

export async function onRequestPost(context) {
  const { request, env } = context;
  const ip = request.headers.get('CF-Connecting-IP') || '0';
  const now = Date.now();
  const rec = buckets.get(ip) || { n: 0, t: now };
  if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
  rec.n += 1;
  buckets.set(ip, rec);
  if (rec.n > 12) return json({ ok: false, error: 'rate' }, 429);

  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_body' }, 400); }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const msgs = raw.filter(function (m) {
    return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim();
  }).map(function (m) {
    return { role: m.role, content: m.content.slice(0, 800) };
  });
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ ok: false, error: 'bad_body' }, 400);

  const key = env.AXI_API_KEY || env.OPENAI_API_KEY || '';
  const base = (env.AXI_BASE || 'https://api.deepseek.com').replace(/\/+$/, '');
  const model = env.AXI_MODEL || 'deepseek-chat';

  const [posts, notices] = await Promise.all([latestPosts(), latestNotices()]);
  const sys = PERSONA + '\n\n【站内最新内容】\n公告：\n' + (notices || '（暂时读不到）') +
    '\n最新帖子：\n' + (posts || '（暂时读不到）') + '\n\n【赛事信息】\n' + EVENT;

  const target = key ? (base + '/chat/completions') : PROXY;
  const payload = key
    ? { model: model, temperature: 0.8, max_tokens: 500, stream: false, messages: [{ role: 'system', content: sys }].concat(msgs) }
    : { sys: sys, messages: msgs };
  const headers = key
    ? { 'content-type': 'application/json', authorization: 'Bearer ' + key }
    : { 'content-type': 'application/json', 'x-tst-gate': GATE };

  try {
    const r = await fetch(target, { method: 'POST', headers: headers, body: JSON.stringify(payload) });
    const d = await r.json().catch(function () { return null; });
    if (!d) return json({ ok: false, error: 'upstream' }, 502);
    if (d.error === 'rate') return json({ ok: false, error: 'rate' }, 429);
    const reply = d.reply || (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content);
    if (!reply) return json({ ok: false, error: 'empty', msg: String(d.msg || d.error || '').slice(0, 160) }, 502);
    return json({ ok: true, reply: String(reply).trim() });
  } catch (e) {
    return json({ ok: false, error: 'network' }, 502);
  }
}

export async function onRequestGet(context) {
  const env = (context && context.env) || {};
  return json({ ok: true, mascot: '阿汐', ready: true, model: env.AXI_MODEL || 'deepseek-chat' });
}
