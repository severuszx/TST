import { json, cors } from '../_tst_shared.js';

const START_DAY = '2026-12-20';
const PHASES = [
  { key: 'pre', name: '预热公告', from: 1, to: 1 },
  { key: 'submit', name: '官网投稿', from: 2, to: 6 },
  { key: 'review', name: '审核与实地核查', from: 7, to: 8 },
  { key: 'vote', name: '展示与投票', from: 9, to: 14 },
  { key: 'settle', name: '统计结算', from: 15, to: 15 },
  { key: 'award', name: '发奖与公示', from: 16, to: 18 },
];
const KEY_FALLBACK = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';

function nowSec() { return Math.floor(Date.now() / 1000); }
function dayIndex() { return Math.floor((Date.now() - Date.parse(START_DAY + 'T00:00:00+08:00')) / 86400000) + 1; }
function phaseOf() {
  const n = dayIndex();
  for (let i = 0; i < PHASES.length; i++) {
    const p = PHASES[i];
    if (n >= p.from && n <= p.to) return { key: p.key, name: p.name, day: n, from: p.from, to: p.to };
  }
  return { key: n < 1 ? 'pending' : 'closed', name: n < 1 ? '尚未开始' : '活动已结束', day: n, from: 0, to: 0 };
}
function clip(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }
function tokenOf(request) {
  const a = request.headers.get('authorization') || '';
  return (a.replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
}
function adminNicks(env) {
  return String((env && env.EXPO_ADMINS) || 'severuszx').toLowerCase().split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}
async function whoIs(request, env) {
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
  if (nick && adminNicks(env).indexOf(nick.toLowerCase()) >= 0) admin = true;
  return { nick: nick, admin: admin };
}
function keyOK(request, env) {
  const k = String(request.headers.get('x-tst-key') || '');
  const key = (env && env.TST_TOKEN) || KEY_FALLBACK;
  return !!k && k === key;
}
function workOut(w, votes) {
  return {
    id: w.id,
    name: w.name,
    gid: w.gid,
    cat: w.cat,
    coord: w.coord,
    intro: w.intro,
    shots: Number(w.shots || 0),
    video: w.video || '',
    visit: Number(w.visit || 0),
    status: w.status,
    reason: w.reason || '',
    votes: Number(votes || 0),
    voted: false,
    score: Number(w.score || 0),
    owner: w.owner,
    scores: [Number(w.s1 || 0), Number(w.s2 || 0), Number(w.s3 || 0), Number(w.s4 || 0)],
    resubmits: Number(w.resubmits || 0),
    createdAt: Number(w.created || 0),
  };
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors(request) });

  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);

  const who = await whoIs(request, env);
  const admin = who.admin || keyOK(request, env);
  const phase = phaseOf();

  if (!admin) return json({ ok: false, error: 'forbidden', phase: phase }, 403, request);

  const url = new URL(request.url);

  if (request.method === 'GET') {
    const st = clip(url.searchParams.get('st') || 'pending', 12);
    const rows = await db.prepare('SELECT * FROM expo_work WHERE status=? ORDER BY created DESC').bind(st).all();
    const list = (rows && rows.results) || [];
    const ids = list.map(function (w) { return w.id; });
    let cnt = {};
    if (ids.length) {
      const qs = ids.map(function () { return '?'; }).join(',');
      const stmt = db.prepare('SELECT work, COUNT(*) AS n FROM expo_vote WHERE work IN (' + qs + ') GROUP BY work');
      const r = await stmt.bind.apply(stmt, ids).all();
      ((r && r.results) || []).forEach(function (x) { cnt[x.work] = Number(x.n); });
    }
    return json({ ok: true, who: who.nick || 'key', phase: phase, list: list.map(function (w) { return workOut(w, cnt[w.id] || 0); }) }, 200, request);
  }

  if (request.method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) { body = {}; }
    const op = String(body.op || '');
    const id = clip(body.id, 40);
    if (op !== 'review') return json({ ok: false, error: 'bad_op' }, 200, request);

    const w = await db.prepare('SELECT * FROM expo_work WHERE id=?').bind(id).first();
    if (!w) return json({ ok: false, error: 'not_found' }, 404, request);

    const act = String(body.decision || '');
    const note = String(body.note == null ? '' : body.note).trim().slice(0, 200);
    const by = who.nick || 'key';

    if (act === 'pass') {
      const sc = Array.isArray(body.scores) ? body.scores : [0, 0, 0, 0];
      const nums = sc.map(function (x) { const n = Math.round(Number(x) || 0); return n < 0 ? 0 : (n > 100 ? 100 : n); });
      const total = Math.round(nums[0] * 0.3 + nums[1] * 0.3 + nums[2] * 0.2 + nums[3] * 0.2);
      await db.prepare('UPDATE expo_work SET status=?,reason=?,score=?,s1=?,s2=?,s3=?,s4=?,admin=?,reviewed=? WHERE id=?')
        .bind('live', '', total, nums[0], nums[1], nums[2], nums[3], by, nowSec(), id).run();
      await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, by, 'pass', note, nowSec()).run();
      return json({ ok: true, score: total }, 200, request);
    }

    if (act === 'reject') {
      if (note.length < 4) return json({ ok: false, error: 'need_reason' }, 200, request);
      if (Number(w.resubmits || 0) >= 1) {
        await db.prepare('UPDATE expo_work SET status=?,reason=?,admin=?,reviewed=? WHERE id=?')
          .bind('rejected', note + '（已用尽一次重投资格）', by, nowSec(), id).run();
        await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, by, 'reject_final', note, nowSec()).run();
        return json({ ok: true, final: true }, 200, request);
      }
      await db.prepare('UPDATE expo_work SET status=?,reason=?,admin=?,reviewed=?,resubmits=? WHERE id=?')
        .bind('rejected', note, by, nowSec(), Number(w.resubmits || 0) + 1, id).run();
      await db.prepare('INSERT INTO expo_log (work,admin,action,note,ts) VALUES (?,?,?,?,?)').bind(id, by, 'reject', note, nowSec()).run();
      return json({ ok: true, final: false }, 200, request);
    }

    return json({ ok: false, error: 'bad_decision' }, 200, request);
  }

  return json({ ok: false, error: 'method' }, 405, request);
}
