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
    id: 'srvopen',
    title: '要不要开一个新服？',
    days: 7,
    sort: -3,
    note: '现在的服照常开着，这题问的是另起一台网易基岩版新服。先答这题，下面两题是开的话选哪种。',
    opts: [
      { oid: 'yes', label: '要开', sub: '再起一台，人多就分流' },
      { oid: 'no', label: '先别开', sub: '现在这台够用，先把内容做好' },
    ],
  },
  {
    id: 'srvtype',
    title: '新服开山头还是租聘服？',
    days: 7,
    sort: -2,
    note: '山头是自己搭、机器自己出，改配置没人拦你；租聘是买现成的、按月付、出问题找客服。后面数字是同时在线人数，直接连规模一起选。',
    opts: [
      { oid: 's4', label: '山头 · 4 人', sub: '自己搭，小而安静' },
      { oid: 's12', label: '山头 · 12 人', sub: '自己搭，熟人小圈子' },
      { oid: 's40', label: '山头 · 40 人', sub: '自己搭，撑得起活动' },
      { oid: 'r10', label: '租聘 · 10 人', sub: '买现成，省心' },
      { oid: 'r20', label: '租聘 · 20 人', sub: '买现成，够日常' },
      { oid: 'r40', label: '租聘 · 40 人', sub: '买现成，撑得起活动' },
    ],
  },
  {
    id: 'srvmode',
    title: '新服想玩什么？',
    days: 7,
    sort: -1,
    note: '都是网易基岩版。下面没有你想要的，就自己投一个，写清玩法名和一句话规则，别只写「随便」。',
    opts: [
      { oid: 'g1', label: '纯生存', sub: '原版，慢慢玩' },
      { oid: 'g2', label: '无规则', sub: 'PVP、抄家都放开' },
      { oid: 'g3', label: '半规则模组服', sub: '装模组，禁恶意破坏' },
      { oid: 'g4', label: '生电服', sub: '红石机器为主' },
      { oid: 'g5', label: '建筑服', sub: '一起造，不打架' },
    ],
  },
  {
    id: 'mod',
    title: '新服要加什么模组？',
    days: 7,
    sort: -4,
    note: '多选，最多勾 10 个，勾错了再点一下就取消。表里没看到的，自己传一个上来，每人限一个，传完也能被人投。',
    opts: MOD_SEED,
  },
  {
    id: 'look',
    title: '官网看板娘用哪个形象？',
    days: 14,
    sort: 1,
    note: '十个人设都画好了，点开可以看大图。选一个你最想让她站在官网右下角、点开就能聊天的。',
    opts: [
      { oid: 'i1', label: '寄居蟹少女', sub: '背着壳到处跑', img: 'https://aka.doubaocdn.com/s/TZ6VmMw1BO' },
      { oid: 'i2', label: '鲸鱼睡袋', sub: '圆滚滚一只', img: 'https://aka.doubaocdn.com/s/UmLmmUhpqy' },
      { oid: 'i3', label: '灯塔看守', sub: '提灯照夜海', img: 'https://aka.doubaocdn.com/s/IWUUVcJWdH' },
      { oid: 'i4', label: '水母少女', sub: '半透明伞帽', img: 'https://aka.doubaocdn.com/s/b3NZ2un19I' },
      { oid: 'i5', label: '珊瑚小妖', sub: '拎只小海星', img: 'https://aka.doubaocdn.com/s/p9P9vpaZVb' },
      { oid: 'i6', label: '海豹耳娘', sub: '毛绒外套', img: 'https://aka.doubaocdn.com/s/5YyeJ2nUzl' },
      { oid: 'i7', label: '潮汐巫女', sub: '和风纸垂', img: 'https://aka.doubaocdn.com/s/5ohU3HDJVj' },
      { oid: 'i8', label: '深海灯笼', sub: '头顶小灯', img: 'https://aka.doubaocdn.com/s/Q6AN7o6CHL' },
      { oid: 'i9', label: '灯塔猫娘', sub: '船锚尾巴', img: 'https://aka.doubaocdn.com/s/AxJ32GottR' },
      { oid: 'i10', label: '方块精灵', sub: '草方块帽', img: 'https://aka.doubaocdn.com/s/4hSkc4VSzT' },
    ],
  },
  {
    id: 'name',
    title: '她叫什么名字？',
    days: 14,
    sort: 2,
    note: '选一个顺口的。都觉得不合适，下面能自己投一个。',
    opts: [
      { oid: 'n1', label: '汐汐', sub: '叠字，好叫' },
      { oid: 'n2', label: '小潮', sub: '' },
      { oid: 'n3', label: '阿汐', sub: '' },
      { oid: 'n4', label: '潮音', sub: '' },
      { oid: 'n5', label: '沫沫', sub: '' },
      { oid: 'n6', label: '浪白', sub: '' },
      { oid: 'n7', label: '海盐', sub: '' },
      { oid: 'n8', label: '小慢', sub: 'The Slow Tide' },
      { oid: 'n9', label: '潮生', sub: '' },
      { oid: 'n10', label: '贝壳', sub: '' },
    ],
  },
  {
    id: 'anim',
    title: '新版注册动画用哪套？',
    days: 7,
    sort: 0,
    note: '看完再投，票最高的先做进服务器。',
    opts: [
      { oid: 'bv1', label: '第一个', sub: '', link: 'BV1f3qUBfE8z' },
      { oid: 'bv2', label: '第二个', sub: '', link: 'BV1pz4y1E7Up' },
      { oid: 'bv3', label: '第三个', sub: '', link: 'BV1eBCKYWEbf' },
      { oid: 'bv4', label: '第四个', sub: '', link: 'BV1mm3vz4E4P' },
      { oid: 'bv5', label: '第五个', sub: '', link: 'BV1KD8568EzQ' },
    ],
  },
];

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

  return ((polls && polls.results) || []).map(function (p) {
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
