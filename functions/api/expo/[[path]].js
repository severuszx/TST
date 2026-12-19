import { json, cors } from '../_tst_shared.js';

const CATS = ['产线', '传动', '列车', '载具', '实用机器', '奇观'];
const DAILY_VOTES = 3;
const IP_DAILY_VOTES = 24;
const MAX_SHOTS = 5;

const DDL = [
  'CREATE TABLE IF NOT EXISTS expo_work (id TEXT PRIMARY KEY, owner TEXT, name TEXT, gid TEXT, cat TEXT, coord TEXT, intro TEXT, shots INTEGER, video TEXT, visit INTEGER, agree INTEGER, status TEXT, reason TEXT, score INTEGER, s1 INTEGER, s2 INTEGER, s3 INTEGER, s4 INTEGER, admin TEXT, created INTEGER, reviewed INTEGER, resubmits INTEGER)',
  'CREATE TABLE IF NOT EXISTS expo_vote (day TEXT, nick TEXT, work TEXT, ts INTEGER, ip TEXT, PRIMARY KEY(day,nick,work))',
  'CREATE TABLE IF NOT EXISTS expo_log (id INTEGER PRIMARY KEY AUTOINCREMENT, work TEXT, admin TEXT, action TEXT, note TEXT, ts INTEGER)',
];

function nowSec() { return Math.floor(Date.now() / 1000); }
function dayCN() {
  const t = new Date(Date.now() + 8 * 3600 * 1000);
  return t.toISOString().slice(0, 10);
}
function tokenOf(request) {
  const a = request.headers.get('authorization') || '';
  return (a.replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
}
function clip(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }

async function ensure(db) {
  await db.batch(DDL.map(function (s) { return db.prepare(s); }));
}

async function whoIs(request) {
  const t = tokenOf(request);
  if (!t) return { nick: '', admin: false };
  let nick = '', admin = false;
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/me', { headers: { Authorization: 'Bearer ' + t } });
    const d = await r.json();
    if (d && d.ok) {
      nick = clip(d.nickname || (d.email || '').split('@')[0] || '', 24);
      const role = String(d.role || '').toLowerCase();
      admin = !!(d.admin || d.is_admin || d.isAdmin || role === 'admin' || role === 'owner' || Number(d.level || 0) >= 9);
    }
  } catch (e) {}
  return { nick: nick, admin: admin };
}

function adminByKey(request, env) {
  const k = String(request.headers.get('x-tst-key') || '');
  return !!k && k === (env.TST_TOKEN || '');
}

function ipOf(request) {
  return String(request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
}

function workRow(r, votes, mine) {
  return {
    id: r.id,
    name: r.name,
    gid: r.gid,
    cat: r.cat,
    coord: r.coord,
    intro: r.intro,
    shots: Number(r.shots || 0),
    video: r.video || '',
    visit: Number(r.visit || 0),
    status: r.status,
    reason: r.reason || '',
    votes: Number(votes || 0),
    voted: !!mine,
    score: Number(r.score || 0),
  };
}

async function counts(db, ids) {
  if (!ids.length) return {};
  const qs = ids.map(function () { return '?'; }).join(',');
  const stmt = db.prepare('SELECT work, COUNT(*) AS n FROM expo_vote WHERE work IN (' + qs + ') GROUP BY work');
  const r = await stmt.bind.apply(stmt, ids).all();
  const out = {};
  ((r && r.results) || []).forEach(function (x) { out[x.work] = Number(x.n); });
  return out;
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors(request) });

  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);

  const url = new URL(request.url);
  const action = url.pathname.replace(/^\/api\/expo\/?/, '').replace(/\/$/, '') || 'list';

  try { await ensure(db); } catch (e) {}

  /* 图片：存站点 KV，键名固定，便于撤销时整体清理 */
  if (action === 'img') {
    const id = clip(url.searchParams.get('id'), 40);
    const n = clip(url.searchParams.get('n'), 3);
    if (!id || !env.SITE_CACHE) return new Response('', { status: 404 });
    const obj = await env.SITE_CACHE.get('expoimg:' + id + ':' + n, 'arrayBuffer');
    if (!obj) return new Response('', { status: 404 });
    return new Response(obj, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=2592000' } });
  }

  const who = await whoIs(request);
  const admin = who.admin || adminByKey(request, env);

  if (request.method === 'GET') {
    if (action === 'list') {
      const cat = clip(url.searchParams.get('cat'), 12);
      const sort = url.searchParams.get('sort') === 'new' ? 'new' : 'hot';
      const rows = await db.prepare('SELECT * FROM expo_work WHERE status=? ORDER BY created DESC').bind('live').all();
      let list = (rows && rows.results) || [];
      if (cat) list = list.filter(function (w) { return w.cat === cat; });
      const cnt = await counts(db, list.map(function (w) { return w.id; }));
      let mineIds = {};
      if (who.nick) {
        const mv = await db.prepare('SELECT work FROM expo_vote WHERE day=? AND nick=?').bind(dayCN(), who.nick).all();
        ((mv && mv.results) || []).forEach(function (x) { mineIds[x.work] = 1; });
      }
      const out = list.map(function (w) { return workRow(w, cnt[w.id] || 0, mineIds[w.id]); });
      if (sort === 'hot') out.sort(function (a, b) { return b.votes - a.votes; });
      return json({ ok: true, list: out, cats: CATS, left: Math.max(0, DAILY_VOTES - Object.keys(mineIds).length) }, 200, request);
    }

    if (action === 'detail') {
      const id = clip(url.searchParams.get('id'), 40);
      const w = await db.prepare('SELECT * FROM expo_work WHERE id=?').bind(id).first();
      if (!w) return json({ ok: false, error: 'not_found' }, 404, request);
      if (w.status !== 'live' && !(admin || w.owner === who.nick)) return json({ ok: false, error: 'hidden' }, 404, request);
      const cnt = await counts(db, [id]);
      const mv = who.nick ? await db.prepare('SELECT work FROM expo_vote WHERE day=? AND nick=? AND work=?').bind(dayCN(), who.nick, id).first() : null;
      const row = workRow(w, cnt[id] || 0, !!mv);
      row.reason = w.status === 'rejected' ? w.reason : '';
      return json({ ok: true, work: row }, 200, request);
    }

    if (action === 'mine') {
      if (!who.nick) return json({ ok: false, error: 'login_required' }, 401, request);
      const rows = await db.prepare('SELECT * FROM expo_work WHERE owner=? ORDER BY created DESC').bind(who.nick).all();
      const list = (rows && rows.results) || [];
      const cnt = await counts(db, list.map(function (w) { return w.id; }));
      return json({ ok: true, list: list.map(function (w) { return workRow(w, cnt[w.id] || 0, false); }) }, 200, request);
    }

    if (action === 'rank') {
      const rows = await db.prepare('SELECT * FROM expo_work WHERE status=?').bind('live').all();
      const list = (rows && rows.results) || [];
      const cnt = await counts(db, list.map(function (w) { return w.id; }));
      const maxV = Math.max.apply(null, [1].concat(list.map(function (w) { return cnt[w.id] || 0; })));
      const out = list.map(function (w) {
        const v = cnt[w.id] || 0;
        const adm = Number(w.score || 0);
        const total = Math.round((v / maxV) * 60 + adm * 0.4);
        return { id: w.id, name: w.name, cat: w.cat, owner: w.owner, votes: v, admin: adm, total: total, scored: adm > 0 };
      });
      out.sort(function (a, b) { return b.total - a.total || b.votes - a.votes; });
      return json({ ok: true, list: out }, 200, request);
    }

    if (action === 'admin') {
      if (!admin) return json({ ok: false, error: 'forbidden' }, 403, request);
      const st = url.searchParams.get('st') || 'pending';
      const rows = await db.prepare('SELECT * FROM expo_work WHERE status=? ORDER BY created DESC').bind(st).all();
      const list = (rows && rows.results) || [];
      const cnt = await counts(db, list.map(function (w) { return w.id; }));
      return json({
        ok: true,
        list: list.map(function (w) {
          const r = workRow(w, cnt[w.id] || 0, false);
          r.owner = w.owner;
          r.scores = [Number(w.s1 || 0), Number(w.s2 || 0), Number(w.s3 || 0), Number(w.s4 || 0)];
          r.resubmits = Number(w.resubmits || 0);
          r.createdAt = Number(w.created || 0);
          return r;
        }),
      }, 200, request);
    }

    return json({ ok: false, error: 'bad_action' }, 404, request);
  }

  if (request.method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) { body = {}; }

    if (action === 'submit') {
      if (!who.nick) return json({ ok: false, error: 'login_required' }, 401, request);
      const name = clip(body.name, 40);
      const gid = clip(body.gid, 24);
      const cat = CATS.indexOf(String(body.cat)) >= 0 ? String(body.cat) : '';
      const coord = clip(body.coord, 40);
      const intro = String(body.intro == null ? '' : body.intro).trim().slice(0, 600);
      const video = clip(body.video, 200);
      const visit = body.visit ? 1 : 0;
      const agree = body.agree ? 1 : 0;
      if (name.length < 2) return json({ ok: false, error: 'bad_name' }, 200, request);
      if (!gid) return json({ ok: false, error: 'bad_gid' }, 200, request);
      if (!cat) return json({ ok: false, error: 'bad_cat' }, 200, request);
      if (!coord) return json({ ok: false, error: 'bad_coord' }, 200, request);
      if (intro.length < 100 || intro.length > 300) return json({ ok: false, error: 'bad_intro', len: intro.length }, 200, request);
      if (!agree) return json({ ok: false, error: 'need_agree' }, 200, request);

      const shots = Array.isArray(body.shots) ? body.shots.slice(0, MAX_SHOTS) : [];
      if (!shots.length) return json({ ok: false, error: 'no_shot' }, 200, request);

      const dup = await db.prepare('SELECT id,status FROM expo_work WHERE owner=? AND name=?').bind(who.nick, name).first();
      if (dup && dup.status === 'live') return json({ ok: false, error: 'dup' }, 200, request);
      if (dup && dup.status === 'pending') return json({ ok: false, error: 'pending' }, 200, request);

      const id = 'w' + Date.now().toString(36).slice(-6) + Math.floor(Math.random() * 1296).toString(36);

      if (!env.SITE_CACHE) return json({ ok: false, error: 'no_storage' }, 200, request);
      for (let i = 0; i < shots.length; i++) {
        const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(shots[i] || ''));
        if (!m) return json({ ok: false, error: 'bad_img' }, 200, request);
        const bin = Uint8Array.from(atob(m[2]), function (c) { return c.charCodeAt(0); });
        if (bin.byteLength > 1400 * 1024) return json({ ok: false, error: 'img_too_big' }, 200, request);
        await env.SITE_CACHE.put('expoimg:' + id + ':' + i, bin, { expirationTtl: 90 * 86400 });
      }

      await db.prepare(
        'INSERT INTO expo_work (id,owner,name,gid,cat,coord,intro,shots,video,visit,agree,status,reason,score,s1,s2,s3,s4,admin,created,reviewed,resubmits) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
      ).bind(id, who.nick, name, gid, cat, coord, intro, shots.length, video, visit, agree, 'pending', '', 0, 0, 0, 0, 0, '', nowSec(), 0, 0).run();

      return json({ ok: true, id: id }, 200, request);
    }

    if (action === 'vote') {
      if (!who.nick) return json({ ok: false, error: 'login_required' }, 401, request);
      const id = clip(body.id, 40);
      const w = await db.prepare('SELECT id,status FROM expo_work WHERE id=?').bind(id).first();
      if (!w || w.status !== 'live') return json({ ok: false, error: 'not_found' }, 404, request);

      const day = dayCN();
      const used = await db.prepare('SELECT COUNT(*) AS n FROM expo_vote WHERE day=? AND nick=?').bind(day, who.nick).first();
      if (Number(used && used.n) >= DAILY_VOTES) return json({ ok: false, error: 'quota', left: 0 }, 200, request);

      const ip = ipOf(request);
      if (ip) {
        const ipUsed = await db.prepare('SELECT COUNT(*) AS n FROM expo_vote WHERE day=? AND ip=?').bind(day, ip).first();
        if (Number(ipUsed && ipUsed.n) >= IP_DAILY_VOTES) return json({ ok: false, error: 'ip_limit' }, 200, request);
      }

      const had = await db.prepare('SELECT work FROM expo_vote WHERE day=? AND nick=? AND work=?').bind(day, who.nick, id).first();
      if (had) return json({ ok: false, error: 'voted_today' }, 200, request);

      await db.prepare('INSERT INTO expo_vote (day,nick,work,ts,ip) VALUES (?,?,?,?,?)').bind(day, who.nick, id, nowSec(), ip).run();
      const cnt = await counts(db, [id]);
      const left = DAILY_VOTES - Number(used && used.n) - 1;
      return json({ ok: true, votes: cnt[id] || 0, left: left }, 200, request);
    }

    if (action === 'admin') {
      if (!admin) return json({ ok: false, error: 'forbidden' }, 403, request);
      const op = String(body.op || '');
      const id = clip(body.id, 40);
      if (op === 'review') {
        const w = await db.prepare('SELECT * FROM expo_work WHERE id=?').bind(id).first();
        if (!w) return json({ ok: false, error: 'not_found' }, 404, request);
        const act = String(body.decision || '');
        const note = String(body.note == null ? '' : body.note).trim().slice(0, 200);
        if (act === 'pass') {
          const sc = Array.isArray(body.scores) ? body.scores : [0, 0, 0, 0];
          const nums = sc.map(function (x) { const n = Math.round(Number(x) || 0); return n < 0 ? 0 : (n > 100 ? 100 : n); });
          const total = Math.round((nums[0] * 0.3) + (nums[1] * 0.3) + (nums[2] * 0.2) + (nums[3] * 0.2));
          await db.prepare('UPDATE expo_work SET status=?,reason=?,score=?,s1=?,s2=?,s3=?,s4=?,admin=?,reviewed=? WHERE id=?')
            .bind('live', '', total, nums[0], nums[1], nums[2], nums[3], who.nick || 'key', nowSec(), id).run();
          await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, who.nick || 'key', 'pass', note, nowSec()).run();
          return json({ ok: true, score: total }, 200, request);
        }
        if (act === 'reject') {
          if (note.length < 4) return json({ ok: false, error: 'need_reason' }, 200, request);
          if (Number(w.resubmits || 0) >= 1) {
            await db.prepare('UPDATE expo_work SET status=?,reason=?,admin=?,reviewed=? WHERE id=?')
              .bind('rejected', note + '（已用尽一次重投资格）', who.nick || 'key', nowSec(), id).run();
            await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, who.nick || 'key', 'reject_final', note, nowSec()).run();
            return json({ ok: true, final: true }, 200, request);
          }
          await db.prepare('UPDATE expo_work SET status=?,reason=?,admin=?,reviewed=?,resubmits=? WHERE id=?')
            .bind('rejected', note, who.nick || 'key', nowSec(), Number(w.resubmits || 0) + 1, id).run();
          await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, who.nick || 'key', 'reject', note, nowSec()).run();
          return json({ ok: true, final: false }, 200, request);
        }
        return json({ ok: false, error: 'bad_decision' }, 200, request);
      }
      return json({ ok: false, error: 'bad_op' }, 200, request);
    }

    return json({ ok: false, error: 'bad_action' }, 404, request);
  }

  return json({ ok: false, error: 'method' }, 405, request);
}
