import { json } from '../api/_tst_shared.js';

const DDL = [
  'CREATE TABLE IF NOT EXISTS vote_poll (id TEXT PRIMARY KEY, title TEXT, note TEXT, days INTEGER, status TEXT, created_at INTEGER, sort INTEGER)',
  'CREATE TABLE IF NOT EXISTS vote_opt (poll TEXT, oid TEXT, label TEXT, sub TEXT, link TEXT, ord INTEGER, PRIMARY KEY(poll,oid))',
  'CREATE TABLE IF NOT EXISTS vote_ballot (poll TEXT, nick TEXT, oid TEXT, ts INTEGER, PRIMARY KEY(poll,nick))',
];

const SEED = [
  {
    id: 'anim', title: '新版注册动画用哪套？', days: 7, sort: 0,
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
const NOTE = '看完再投，票最高的先做进服务器。';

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

async function fixAll(db) {
  try {
    const st = [];
    const drop = await db.prepare("SELECT COUNT(*) AS n FROM vote_poll WHERE id IN ('dev','server')").first();
    if (drop && Number(drop.n) > 0) {
      st.push(db.prepare("DELETE FROM vote_ballot WHERE poll IN ('dev','server')"));
      st.push(db.prepare("DELETE FROM vote_opt WHERE poll IN ('dev','server')"));
      st.push(db.prepare("DELETE FROM vote_poll WHERE id IN ('dev','server')"));
    }
    const p = await db.prepare("SELECT note FROM vote_poll WHERE id='anim'").first();
    if (p && p.note !== NOTE) st.push(db.prepare('UPDATE vote_poll SET note=? WHERE id=?').bind(NOTE, 'anim'));
    const opts = await db.prepare("SELECT oid,label,sub FROM vote_opt WHERE poll='anim' ORDER BY ord ASC").all();
    ((opts && opts.results) || []).forEach(function (r, i) {
      const want = ORD[i];
      if (want && (r.label !== want || (r.sub || '') !== '')) {
        st.push(db.prepare("UPDATE vote_opt SET label=?, sub='' WHERE poll='anim' AND oid=?").bind(want, r.oid));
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
    await fixAll(db);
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
