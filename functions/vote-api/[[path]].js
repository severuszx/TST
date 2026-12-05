import { json } from '../api/_tst_shared.js';

const DDL = [
  'CREATE TABLE IF NOT EXISTS vote_poll (id TEXT PRIMARY KEY, title TEXT, note TEXT, days INTEGER, status TEXT, created_at INTEGER, sort INTEGER)',
  'CREATE TABLE IF NOT EXISTS vote_opt (poll TEXT, oid TEXT, label TEXT, sub TEXT, link TEXT, ord INTEGER, PRIMARY KEY(poll,oid))',
  'CREATE TABLE IF NOT EXISTS vote_ballot (poll TEXT, nick TEXT, oid TEXT, ts INTEGER, PRIMARY KEY(poll,nick))',
];

const SEED = [
  {
    id: 'anim', title: '新版注册动画用哪套？', days: 7, sort: 0,
    note: '五段都看完再选。票最高的先做进注册流程，下个版本能玩到。',
    opts: [
      { oid: 'bv1', label: '[MCBE] MK-RPG 服务器开发日志 I 注册动画', sub: '镜头推进到角色创建，节奏最稳', link: 'BV1f3qUBfE8z' },
      { oid: 'bv2', label: '[MCBE] 全网最抽象的注册动画 教程', sub: '拆指令讲怎么复刻，照抄能跑', link: 'BV1pz4y1E7Up' },
      { oid: 'bv3', label: '某服务器的硬控注册', sub: '硬控式，几乎强制新手过一遍', link: 'BV1eBCKYWEbf' },
      { oid: 'bv4', label: 'MC 服务器开发 4：注册动画及新手流程', sub: '开发视角串注册与新手引导', link: 'BV1mm3vz4E4P' },
      { oid: 'bv5', label: '租赁服注册动画', sub: '轻量版，指令少一半', link: 'BV1KD8568EzQ' },
    ],
  },
  {
    id: 'dev', title: '下个版本先做什么？', days: 6, sort: 1,
    note: '票最高的排进 2.2，没选上的留着下次再投。',
    opts: [
      { oid: 'nbs', label: '音符盒谱生成器', sub: '把 .nbs 转成命令方块序列', link: '' },
      { oid: 's3d', label: '3D 结构预览', sub: '部署前先看包围盒', link: '' },
      { oid: 'emoji', label: '聊天室表情包', sub: '贴图而不是 emoji', link: '' },
    ],
  },
  {
    id: 'server', title: '服务器周末加开第二服？', days: 5, sort: 2,
    note: '人多时排队超过 8 分钟就一直有人问这事。',
    opts: [
      { oid: 'yes', label: '加开', sub: '周六日 19:00–23:00', link: '' },
      { oid: 'no', label: '不加', sub: '先把现有的卡顿修好', link: '' },
    ],
  },
];

const COPY_FIX = [
  ['anim', '五个参考做法都放在官网页里直接播，不用跳站。票最高的那套先做成服务器里的注册流程。', '五段都看完再选。票最高的先做进注册流程，下个版本能玩到。'],
  ['dev', '票数最高的一项进 2.2 的排期，落选项进备选池，下轮再投。', '票最高的排进 2.2，没选上的留着下次再投。'],
];

function nowSec() { return Math.floor(Date.now() / 1000); }
function tokenOf(request) {
  const a = request.headers.get('authorization') || '';
  return (a.replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
}

const AUTH_BASE = 'https://theslowtidefk.pages.dev';

async function nickOf(db, request) {
  const t = tokenOf(request);
  if (!t) return '';
  try {
    const r = await fetch(AUTH_BASE + '/api/me', { headers: { Authorization: 'Bearer ' + t } });
    const d = await r.json();
    if (d && d.ok) {
      const n = String(d.nickname || (d.email || '').split('@')[0] || '').trim().slice(0, 24);
      if (n) return n;
    }
  } catch (e) {}
  try {
    const r1 = await db.prepare('SELECT nick FROM sessions WHERE token=?').bind(t).first();
    if (r1 && r1.nick) return String(r1.nick);
  } catch (e) {}
  try {
    const r2 = await db.prepare('SELECT nick FROM users WHERE token=?').bind(t).first();
    if (r2 && r2.nick) return String(r2.nick);
  } catch (e) {}
  return '';
}

async function fixCopy(db) {
  try {
    const rows = await db.prepare("SELECT id,note FROM vote_poll WHERE id IN ('anim','dev')").all();
    const st = [];
    ((rows && rows.results) || []).forEach(function (r) {
      for (let i = 0; i < COPY_FIX.length; i++) {
        if (COPY_FIX[i][0] === r.id && r.note === COPY_FIX[i][1]) {
          st.push(db.prepare('UPDATE vote_poll SET note=? WHERE id=?').bind(COPY_FIX[i][2], r.id));
        }
      }
    });
    if (st.length) await db.batch(st);
  } catch (e) {}
}

async function missing(db) {
  try { await db.prepare('SELECT 1 FROM vote_poll LIMIT 1').first(); return false; } catch (e) { return true; }
}

async function ensure(db) {
  if (!(await missing(db))) return;
  await db.batch(DDL.map(function (s) { return db.prepare(s); }));
  const c = await db.prepare('SELECT COUNT(*) AS n FROM vote_poll').first();
  if (c && Number(c.n) > 0) return;
  const t = nowSec();
  const stmts = [];
  SEED.forEach(function (p) {
    stmts.push(db.prepare('INSERT OR IGNORE INTO vote_poll (id,title,note,days,status,created_at,sort) VALUES (?,?,?,?,?,?,?)')
      .bind(p.id, p.title, p.note, p.days, 'open', t, p.sort));
    p.opts.forEach(function (o, i) {
      stmts.push(db.prepare('INSERT OR IGNORE INTO vote_opt (poll,oid,label,sub,link,ord) VALUES (?,?,?,?,?,?)')
        .bind(p.id, o.oid, o.label, o.sub, o.link || '', i));
    });
  });
  await db.batch(stmts);
}

async function loadPolls(db, nick) {
  const polls = await db.prepare('SELECT id,title,note,days,status,created_at,sort FROM vote_poll ORDER BY sort ASC, created_at DESC').all();
  const opts = await db.prepare('SELECT poll,oid,label,sub,link,ord FROM vote_opt ORDER BY poll ASC, ord ASC').all();
  const counts = await db.prepare('SELECT poll,oid,COUNT(*) AS c FROM vote_ballot GROUP BY poll,oid').all();
  let mine = { results: [] };
  if (nick) mine = await db.prepare('SELECT poll,oid FROM vote_ballot WHERE nick=?').bind(nick).all();
  const cmap = {}, mmap = {};
  ((counts && counts.results) || []).forEach(function (r) { cmap[r.poll + '|' + r.oid] = Number(r.c) || 0; });
  ((mine && mine.results) || []).forEach(function (r) { mmap[r.poll] = r.oid; });
  return ((polls && polls.results) || []).map(function (p) {
    let total = 0;
    const items = ((opts && opts.results) || []).filter(function (o) { return o.poll === p.id; }).map(function (o) {
      const c = cmap[p.id + '|' + o.oid] || 0;
      total += c;
      return { oid: o.oid, label: o.label, sub: o.sub || '', link: o.link || '', count: c };
    });
    const left = Math.max(0, Math.ceil((Number(p.created_at || 0) + Number(p.days || 0) * 86400 - nowSec()) / 86400));
    return {
      id: p.id, title: p.title, note: p.note || '',
      status: p.status === 'open' && left > 0 ? 'open' : 'closed',
      left: left, total: total, mine: mmap[p.id] || '', opts: items,
    };
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db', polls: [] }, 200, request);
  try {
    await ensure(db);
    await fixCopy(db);
    const polls = await loadPolls(db, await nickOf(db, request));
    return json({ ok: true, polls: polls }, 200, request);
  } catch (e) {
    return json({ ok: false, error: 'db_error', polls: [] }, 200, request);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }
  const poll = String(body.poll || '').slice(0, 40);
  const oid = String(body.oid || '').slice(0, 40);
  if (!poll || !oid) return json({ ok: false, error: 'bad_request' }, 400, request);

  let nick = '';
  try { nick = await nickOf(db, request); } catch (e) {}
  if (!nick) return json({ ok: false, error: 'login_required' }, 401, request);

  try {
    await ensure(db);
    const p = await db.prepare('SELECT id,status,days,created_at FROM vote_poll WHERE id=?').bind(poll).first();
    const o = await db.prepare('SELECT oid FROM vote_opt WHERE poll=? AND oid=?').bind(poll, oid).first();
    if (!p || !o) return json({ ok: false, error: 'not_found' }, 404, request);
    const left = Number(p.created_at || 0) + Number(p.days || 0) * 86400 - nowSec();
    if (p.status !== 'open' || left <= 0) return json({ ok: false, error: 'closed' }, 200, request);

    const had = await db.prepare('SELECT oid FROM vote_ballot WHERE poll=? AND nick=?').bind(poll, nick).first();
    const already = !!(had && had.oid);
    if (!already) {
      await db.prepare('INSERT OR IGNORE INTO vote_ballot (poll,nick,oid,ts) VALUES (?,?,?,?)')
        .bind(poll, nick, oid, nowSec()).run();
    }
    const polls = await loadPolls(db, nick);
    const cur = polls.filter(function (x) { return x.id === poll; })[0] || null;
    return json({ ok: true, already: already, poll: cur, polls: polls }, 200, request);
  } catch (e) {
    return json({ ok: false, error: 'db_error' }, 200, request);
  }
}

export async function onRequestOptions(context) {
  return new Response(null, { headers: json({}, 200, context.request).headers });
}
