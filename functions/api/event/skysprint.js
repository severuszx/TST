const ME_URL = 'https://theslowtidefk.pages.dev/api/me';
const EV = 'skysprint-s1';
const DEADLINE = Date.UTC(2026, 11, 20, 14, 0, 0);

function cors(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.includes(origin) ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };
}

function json(obj, status, request) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) },
  });
}

async function accountOf(request) {
  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return '';
  try {
    const r = await fetch(ME_URL, { headers: { 'Authorization': 'Bearer ' + tk } });
    const d = await r.json();
    if (d && d.ok) {
      const mail = String(d.email || '').trim().toLowerCase();
      if (mail) return mail;
      const nick = String(d.nickname || '').trim().toLowerCase();
      return nick ? 'nick:' + nick : '';
    }
  } catch (e) {  }
  return '';
}

async function ensure(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS event_signup (id INTEGER PRIMARY KEY AUTOINCREMENT, event TEXT, account TEXT, uid TEXT, mc TEXT, contact TEXT, ts INTEGER, status TEXT)"),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS event_signup_uid ON event_signup(event, uid)"),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS event_signup_acc ON event_signup(event, account)"),
  ]);
}

async function state(db, account) {
  let count = 0;
  let me = null;
  try {
    const c = await db.prepare("SELECT COUNT(*) AS n FROM event_signup WHERE event=? AND status='ok'").bind(EV).first();
    count = Number(c && c.n) || 0;
  } catch (e) {  }
  if (account) {
    try {
      const row = await db.prepare("SELECT uid,mc,ts FROM event_signup WHERE event=? AND account=? AND status='ok'").bind(EV, account).first();
      if (row) {
        const pos = await db.prepare("SELECT COUNT(*) AS n FROM event_signup WHERE event=? AND status='ok' AND ts<=?").bind(EV, row.ts).first();
        me = { uid: String(row.uid), mc: String(row.mc || ''), no: Number(pos && pos.n) || 0 };
      }
    } catch (e) {  }
  }
  return { ok: true, count, me, login: !!account, closed: Date.now() > DEADLINE, deadline: '2026-12-20 22:00' };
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

export async function onRequestOptions(context) {
  return new Response(null, { headers: cors(context.request) });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const db = env && env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  try { await ensure(db); } catch (e) {  }
  const account = await accountOf(request);
  if (new URL(request.url).searchParams.get('list') === '1') {
    if (!(await isAdmin(request))) return json({ ok: false, error: 'forbidden' }, 403, request);
    try {
      const r = await db.prepare("SELECT uid,mc,contact,ts FROM event_signup WHERE event=? AND status='ok' ORDER BY ts ASC").bind(EV).all();
      return json({ ok: true, rows: (r && r.results) || [] }, 200, request);
    } catch (e) {
      return json({ ok: false, error: 'db_error' }, 200, request);
    }
  }
  return json(await state(db, account), 200, request);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env && env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  const account = await accountOf(request);
  if (!account) return json({ ok: false, error: 'login_required' }, 401, request);
  if (Date.now() > DEADLINE) return json({ ok: false, error: 'closed' }, 200, request);
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  const raw = String(bd.uid || '').replace(/[^0-9]/g, '').slice(0, 7);
  const mc = String(bd.mc || '').trim().slice(0, 16);
  const contact = String(bd.contact || '').trim().slice(0, 40);
  const n = Number(raw);
  if (!/^\d{7}$/.test(raw) || n < 1229000 || n > 3999999) return json({ ok: false, error: 'bad_uid' }, 200, request);
  if (mc.length < 2) return json({ ok: false, error: 'bad_mc' }, 200, request);
  try { await ensure(db); } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
  const ts = Math.floor(Date.now() / 1000);
  try {
    const byUid = await db.prepare("SELECT account FROM event_signup WHERE event=? AND uid=?").bind(EV, raw).first();
    if (byUid && String(byUid.account) !== account) return json({ ok: false, error: 'uid_taken' }, 200, request);
    const mine = await db.prepare("SELECT id FROM event_signup WHERE event=? AND account=?").bind(EV, account).first();
    if (mine) {
      await db.prepare("UPDATE event_signup SET uid=?, mc=?, contact=?, ts=?, status='ok' WHERE id=?").bind(raw, mc, contact, ts, mine.id).run();
    } else {
      await db.prepare("INSERT INTO event_signup (event,account,uid,mc,contact,ts,status) VALUES (?,?,?,?,?,?,'ok')").bind(EV, account, raw, mc, contact, ts).run();
    }
  } catch (e) {
    return json({ ok: false, error: 'db_error' }, 200, request);
  }
  return json(await state(db, account), 200, request);
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  const db = env && env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  const account = await accountOf(request);
  if (!account) return json({ ok: false, error: 'login_required' }, 401, request);
  try { await ensure(db); } catch (e) {  }
  try {
    await db.prepare("DELETE FROM event_signup WHERE event=? AND account=?").bind(EV, account).run();
  } catch (e) {
    return json({ ok: false, error: 'db_error' }, 200, request);
  }
  return json(await state(db, account), 200, request);
}
