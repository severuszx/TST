// 搜索预联想词：命中站内条目、公告标题与常用问句
const DATA = 'https://theslowtide.pages.dev/api/data?sdv=20261217';

const TITLES = ['进服指南', '客户端下载', '启动器', '服务器公约', 'Wiki', '插件说明', '常见问题', '活动赛事', '帮助与反馈', '账号', '排行榜', '更新日志'];

const ASK = [
  '怎么进服', '客户端在哪下载', '服务器地址和端口', '手机能玩吗', '基岩版怎么安装',
  '公约怎么规定的', '领地怎么圈', '领地维护费怎么算', '最近有什么活动', '掉线怎么办',
  '卡顿怎么调', '账号密码怎么找回', '版本怎么更新', '管理团队怎么联系', '怎么举报违规'
];

function grams(q) {
  const s = q.toLowerCase().replace(/[\s，。？！,.?!：:、；;]/g, '');
  const out = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

function score(text, q, gs) {
  const t = text.toLowerCase();
  if (t.indexOf(q) >= 0) return 10 + (t.indexOf(q) === 0 ? 5 : 0);
  let n = 0;
  for (let i = 0; i < gs.length; i++) if (t.indexOf(gs[i]) >= 0) n += 1;
  return n;
}

export async function onRequest(context) {
  const { request } = context;
  const json = function (o) {
    return new Response(JSON.stringify(o), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  };
  const q = ((new URL(request.url)).searchParams.get('q') || '').trim().toLowerCase().slice(0, 40);
  if (q.length < 1) return json({ ok: true, items: ASK.slice(0, 6) });
  const gs = grams(q);

  const pool = [];
  ASK.forEach(function (a) { pool.push(a); });
  TITLES.forEach(function (t) { pool.push(t); });
  try {
    const r = await fetch(DATA, { headers: { 'user-agent': 'TST-Suggest' } });
    const d = await r.json();
    (d.announcements || []).slice(0, 20).forEach(function (a) {
      if (!a || !a.title) return;
      if ((String(a.id || '') + String(a.title)).indexOf('hist:') >= 0) return;
      if (/java/i.test(a.title)) return;
      const t = String(a.title).replace(/\s+/g, ' ').trim();
      if (t.length >= 4) pool.push(t.slice(0, 22));
    });
  } catch (e) {}

  const seen = {};
  const items = pool.map(function (w) {
    return { w: w, s: score(w, q, gs) };
  }).filter(function (it) {
    if (it.s <= 0) return false;
    const k = it.w.toLowerCase();
    if (seen[k]) return false;
    seen[k] = 1;
    return true;
  }).sort(function (a, b) { return b.s - a.s; })
    .slice(0, 8)
    .map(function (it) { return it.w; });

  return json({ ok: true, items: items });
}
