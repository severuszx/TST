import { json } from '../api/_tst_shared.js';
import { MOD_SEED } from './_mods.js';

const DDL = [
  'CREATE TABLE IF NOT EXISTS vote_poll (id TEXT PRIMARY KEY, title TEXT, note TEXT, days INTEGER, status TEXT, created_at INTEGER, sort INTEGER)',
  'CREATE TABLE IF NOT EXISTS vote_opt (poll TEXT, oid TEXT, label TEXT, sub TEXT, link TEXT, ord INTEGER, PRIMARY KEY(poll,oid))',
  'CREATE TABLE IF NOT EXISTS vote_ballot (poll TEXT, nick TEXT, oid TEXT, ts INTEGER, PRIMARY KEY(poll,nick))',
  'CREATE TABLE IF NOT EXISTS vote_pick (poll TEXT, nick TEXT, oid TEXT, ts INTEGER, PRIMARY KEY(poll,nick,oid))',
];

const ALTERS = [
  'ALTER TABLE vote_opt ADD COLUMN img TEXT',
  'ALTER TABLE vote_opt ADD COLUMN by TEXT',
  'ALTER TABLE vote_opt ADD COLUMN grp TEXT',
];

const MULTI = { mod: 10 };

const SEED = [
  {
    id: 'act',
    title: '你更希望服务器开展什么样的活动？',
    days: 14,
    sort: 0,
    note: '单选，一人一票。票数最高的活动先排期，排期前在公告里给时间。选错了可以改投，改投后原记录被覆盖。',
    opts: [
      { oid: 'build', label: '限时建筑赛', sub: '给主题和 72 小时，成品搬进主城展出' },
      { oid: 'tech', label: '生电红石赛', sub: '比机器效率，成品留在公共区给全服跑' },
      { oid: 'pvp', label: 'PVP 竞技场', sub: '分组淘汰，统一发装备，禁带自己东西' },
      { oid: 'parkour', label: '跑酷计时赛', sub: '专用地图，按最快通关时间排名' },
      { oid: 'survive', label: '极限生存挑战', sub: '空岛或困难开局，限时活到最后' },
      { oid: 'dungeon', label: '组队副本', sub: '刷 Boss 掉装备，按队伍结算奖励' },
      { oid: 'festival', label: '节日集市', sub: '摆摊交易、钓鱼比赛、小游戏串场' },
      { oid: 'photo', label: '建筑巡礼摄影', sub: '打卡服内景点，评最佳截图' },
    ],
  },
];

// 只放这一个投票：其余历史投票不再出现在接口里，票数留在库里不删
const VISIBLE = ['act'];

const ORD = ['第一个', '第二个', '第三个', '第四个', '第五个', '第六个'];
const ANIM_NOTE = '看完再投，票最高的先做进服务器。';

const HARD_END = { srvopen: 1796545800, srvtype: 1796545800, srvmode: 1796545800 };

function nowSec() { return Math.floor(Date.now() / 1000); }
function endOf(p) {
  const h = HARD_END[p.id];
  if (h) return Number(h);
  return Number(p.created_at || 0) + Number(p.days || 0) * 86400;
}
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

async function missing(db) {
  try { await db.prepare('SELECT 1 FROM vote_poll LIMIT 1').first(); return false; } catch (e) { return true; }
}

async function buildSchema(db) {
  await db.batch(DDL.map(function (s) { return db.prepare(s); }));
  for (const a of ALTERS) {
    try { await db.prepare(a).run(); } catch (e) {}
  }
}

async function seedPolls(db) {
  const rows = await db.prepare('SELECT id FROM vote_poll').all();
  const have = {};
  ((rows && rows.results) || []).forEach(function (r) { have[r.id] = 1; });
  const t = nowSec();
  for (const p of SEED) {
    if (have[p.id]) continue;
    const st = [db.prepare('INSERT OR IGNORE INTO vote_poll (id,title,note,days,status,created_at,sort) VALUES (?,?,?,?,?,?,?)')
      .bind(p.id, p.title, p.note, p.days, 'open', t, p.sort)];
    p.opts.forEach(function (o, i) {
      st.push(db.prepare('INSERT OR IGNORE INTO vote_opt (poll,oid,label,sub,link,ord,img,by,grp) VALUES (?,?,?,?,?,?,?,?,?)')
        .bind(p.id, o.oid, o.label, o.sub || '', o.link || '', i, o.img || '', '', o.grp || ''));
    });
    await db.batch(st);
  }
  try {
    const p = await db.prepare(`SELECT note FROM vote_poll WHERE id='anim'`).first();
    if (p && p.note !== ANIM_NOTE) await db.prepare('UPDATE vote_poll SET note=? WHERE id=?').bind(ANIM_NOTE, 'anim').run();
    const opts = await db.prepare(`SELECT oid,label,sub FROM vote_opt WHERE poll='anim' AND (by IS NULL OR by='') ORDER BY ord ASC`).all();
    const st = [];
    ((opts && opts.results) || []).forEach(function (r, i) {
      const want = ORD[i];
      if (want && (r.label !== want || (r.sub || '') !== '')) {
        st.push(db.prepare(`UPDATE vote_opt SET label=?, sub='' WHERE poll='anim' AND oid=?`).bind(want, r.oid));
      }
    });
    if (st.length) await db.batch(st);
  } catch (e) {}
}

async function ensure(db) {
  if (await missing(db)) await buildSchema(db);
  else {
    for (const a of ALTERS) { try { await db.prepare(a).run(); } catch (e) {} }
    try { await db.prepare(DDL[3]).run(); } catch (e) {}
  }
  await seedPolls(db);
}

async function loadPolls(db, nick) {
  const polls = await db.prepare('SELECT id,title,note,days,status,created_at,sort FROM vote_poll ORDER BY sort ASC, created_at DESC').all();
  const opts = await db.prepare('SELECT poll,oid,label,sub,link,ord,img,by,grp FROM vote_opt ORDER BY poll ASC, ord ASC').all();
  const counts = await db.prepare('SELECT poll,oid,COUNT(*) AS c FROM vote_ballot GROUP BY poll,oid').all();
  let picks = { results: [] };
  let joined = { results: [] };
  try {
    picks = await db.prepare('SELECT poll,oid,COUNT(*) AS c FROM vote_pick GROUP BY poll,oid').all();
    joined = await db.prepare('SELECT poll,COUNT(DISTINCT nick) AS n FROM vote_pick GROUP BY poll').all();
  } catch (e) {}
  let mine = { results: [] };
  if (nick) mine = await db.prepare('SELECT poll,oid FROM vote_ballot WHERE nick=?').bind(nick).all();
  let myPicks = { results: [] };
  if (nick) {
    try { myPicks = await db.prepare('SELECT poll,oid FROM vote_pick WHERE nick=?').bind(nick).all(); } catch (e) {}
  }
  const cmap = {}, mmap = {}, pmap = {}, jmap = {}, pickOf = {};
  ((counts && counts.results) || []).forEach(function (r) { cmap[r.poll + '|' + r.oid] = Number(r.c) || 0; });
  ((picks && picks.results) || []).forEach(function (r) { pmap[r.poll + '|' + r.oid] = Number(r.c) || 0; });
  ((joined && joined.results) || []).forEach(function (r) { jmap[r.poll] = Number(r.n) || 0; });
  ((mine && mine.results) || []).forEach(function (r) { mmap[r.poll] = r.oid; });
  ((myPicks && myPicks.results) || []).forEach(function (r) {
    if (!pickOf[r.poll]) pickOf[r.poll] = [];
    pickOf[r.poll].push(r.oid);
  });

  return ((polls && polls.results) || []).filter(function (p) {
    return VISIBLE.indexOf(p.id) >= 0;
  }).map(function (p) {
    const multi = MULTI[p.id] || 0;
    let total = 0;
    const items = ((opts && opts.results) || []).filter(function (o) { return o.poll === p.id; }).map(function (o) {
      const c = multi ? (pmap[p.id + '|' + o.oid] || 0) : (cmap[p.id + '|' + o.oid] || 0);
      total += c;
      return {
        oid: o.oid, label: o.label, sub: o.sub || '', link: o.link || '',
        img: o.img || '', by: o.by || '', grp: o.grp || '', count: c,
      };
    });
    const end = endOf(p);
    const rest = end - nowSec();
    const left = Math.max(0, Math.ceil(rest / 86400));
    return {
      id: p.id, title: p.title, note: p.note || '',
      status: p.status === 'open' && rest > 0 ? 'open' : 'closed',
      left: left, end_at: end, multi: multi, max: multi,
      total: multi ? (jmap[p.id] || 0) : total,
      mine: mmap[p.id] || '', picked: pickOf[p.id] || [], opts: items,
    };
  });
}

async function serveImage(env, poll, oid) {
  const kv = env.SITE_CACHE;
  if (!kv) return new Response('no storage', { status: 404 });
  try {
    const buf = await kv.get('voteimg:' + poll + ':' + oid, { type: 'arrayBuffer' });
    if (!buf) return new Response('not found', { status: 404 });
    return new Response(buf, {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=2592000',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (e) {
    return new Response('error', { status: 500 });
  }
}

function dataUrlToBuffer(s) {
  const m = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(s || ''));
  if (!m) return null;
  try {
    const bin = atob(m[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  } catch (e) { return null; }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const sub = url.pathname.replace(/^\/vote-api\/?/, '');
  if (sub.indexOf('img/') === 0) {
    const parts = sub.split('/');
    if (parts.length >= 3) return serveImage(env, parts[1], parts[2]);
    return new Response('bad', { status: 400 });
  }
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db', polls: [] }, 200, request);
  try {
    await ensure(db);
    const polls = await loadPolls(db, await nickOf(db, request));
    return json({ ok: true, polls: polls, now: nowSec() }, 200, request);
  } catch (e) {
    return json({ ok: false, error: 'db_error', polls: [] }, 200, request);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);

  const action = url.pathname.replace(/^\/vote-api\/?/, '');

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  let nick = '';
  try { nick = await nickOf(db, request); } catch (e) {}

  if (action === 'submit') {
    if (!nick) return json({ ok: false, error: 'login_required' }, 401, request);
    const poll = String(body.poll || '').slice(0, 40);
    const label = String(body.label || '').trim().slice(0, 16);
    const note = String(body.note || '').trim().slice(0, 40);
    if (!poll || label.length < 2) return json({ ok: false, error: 'bad_label' }, 200, request);
    try {
      await ensure(db);
      const pp = await db.prepare('SELECT id,status,days,created_at FROM vote_poll WHERE id=?').bind(poll).first();
      if (!pp) return json({ ok: false, error: 'not_found' }, 404, request);
      const left = endOf(pp) - nowSec();
      if (pp.status !== 'open' || left <= 0) return json({ ok: false, error: 'closed' }, 200, request);
      const cap = MULTI[poll] ? 1 : 2;
      const mine = await db.prepare('SELECT COUNT(*) AS n FROM vote_opt WHERE poll=? AND by=?').bind(poll, nick).first();
      if (mine && Number(mine.n) >= cap) return json({ ok: false, error: 'too_many' }, 200, request);
      const dup = await db.prepare('SELECT oid FROM vote_opt WHERE poll=? AND label=?').bind(poll, label).first();
      if (dup) return json({ ok: false, error: 'dup_label' }, 200, request);

      const oid = 'u' + Date.now().toString(36).slice(-6) + Math.floor(Math.random() * 36).toString(36);
      let img = '';
      if (body.img) {
        const buf = dataUrlToBuffer(body.img);
        if (!buf) return json({ ok: false, error: 'bad_img' }, 200, request);
        if (buf.byteLength > 1200 * 1024) return json({ ok: false, error: 'img_too_big' }, 200, request);
        if (env.SITE_CACHE) {
          await env.SITE_CACHE.put('voteimg:' + poll + ':' + oid, buf, { expirationTtl: 60 * 86400 });
          img = '/vote-api/img/' + poll + '/' + oid;
        }
      }
      const c = await db.prepare('SELECT COUNT(*) AS n FROM vote_opt WHERE poll=?').bind(poll).first();
      const ord = 900 + Number((c && c.n) || 0);
      await db.prepare('INSERT INTO vote_opt (poll,oid,label,sub,link,ord,img,by,grp) VALUES (?,?,?,?,?,?,?,?,?)')
        .bind(poll, oid, label, note, '', ord, img, nick, MULTI[poll] ? '自己上传' : '').run();
      const polls = await loadPolls(db, nick);
      return json({ ok: true, polls: polls }, 200, request);
    } catch (e) {
      return json({ ok: false, error: 'db_error' }, 200, request);
    }
  }

  const poll = String(body.poll || '').slice(0, 40);
  const oid = String(body.oid || '').slice(0, 40);
  if (!poll || !oid) return json({ ok: false, error: 'bad_request' }, 400, request);
  if (!nick) return json({ ok: false, error: 'login_required' }, 401, request);

  if (MULTI[poll]) {
    try {
      await ensure(db);
      const p = await db.prepare('SELECT id,status,days,created_at FROM vote_poll WHERE id=?').bind(poll).first();
      const o = await db.prepare('SELECT oid FROM vote_opt WHERE poll=? AND oid=?').bind(poll, oid).first();
      if (!p || !o) return json({ ok: false, error: 'not_found' }, 404, request);
      if (p.status !== 'open' || endOf(p) - nowSec() <= 0) return json({ ok: false, error: 'closed' }, 200, request);
      const on = body.on === undefined ? true : !!body.on;
      if (on) {
        const have = await db.prepare('SELECT COUNT(*) AS n FROM vote_pick WHERE poll=? AND nick=?').bind(poll, nick).first();
        if (Number((have && have.n) || 0) >= MULTI[poll]) return json({ ok: false, error: 'too_many' }, 200, request);
        await db.prepare('INSERT OR IGNORE INTO vote_pick (poll,nick,oid,ts) VALUES (?,?,?,?)')
          .bind(poll, nick, oid, nowSec()).run();
      } else {
        await db.prepare('DELETE FROM vote_pick WHERE poll=? AND nick=? AND oid=?').bind(poll, nick, oid).run();
      }
      const polls = await loadPolls(db, nick);
      return json({ ok: true, polls: polls }, 200, request);
    } catch (e) {
      return json({ ok: false, error: 'db_error' }, 200, request);
    }
  }

  try {
    await ensure(db);
    const p = await db.prepare('SELECT id,status,days,created_at FROM vote_poll WHERE id=?').bind(poll).first();
    const o = await db.prepare('SELECT oid FROM vote_opt WHERE poll=? AND oid=?').bind(poll, oid).first();
    if (!p || !o) return json({ ok: false, error: 'not_found' }, 404, request);
    const left = endOf(p) - nowSec();
    if (p.status !== 'open' || left <= 0) return json({ ok: false, error: 'closed' }, 200, request);

    const had = await db.prepare('SELECT oid FROM vote_ballot WHERE poll=? AND nick=?').bind(poll, nick).first();
    const already = !!(had && had.oid);
    if (!already) {
      await db.prepare('INSERT OR IGNORE INTO vote_ballot (poll,nick,oid,ts) VALUES (?,?,?,?)')
        .bind(poll, nick, oid, nowSec()).run();
    } else if (body.change) {
      await db.prepare('UPDATE vote_ballot SET oid=?, ts=? WHERE poll=? AND nick=?')
        .bind(oid, nowSec(), poll, nick).run();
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
