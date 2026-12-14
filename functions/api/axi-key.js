const ADMIN_URL = 'https://theslowtidefk.pages.dev/api/admin/users';

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' },
  });
}

async function isAdmin(request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth) return false;
  try {
    const r = await fetch(ADMIN_URL, {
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

async function ready(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS axi_keys (code TEXT PRIMARY KEY, enabled INTEGER DEFAULT 1, created_at INTEGER, daily_limit INTEGER DEFAULT 0)').run();
  try { await db.prepare('ALTER TABLE axi_keys ADD COLUMN daily_limit INTEGER DEFAULT 0').run(); } catch (e) { }
  try { await db.prepare('ALTER TABLE axi_keys ADD COLUMN open_mode INTEGER DEFAULT 0').run(); } catch (e) { }
}

function normLimit(v) {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) return 0;
  return Math.min(Math.floor(n), 9999);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'content-type, authorization',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
    },
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const code = String(new URL(request.url).searchParams.get('code') || '').trim();
  if (!code) return json({ ok: false, error: 'code_required' }, 400);
  const db = env && env.TST_DB;
  let ok = false;
  let limit = 0;
  if (db) {
    try {
      await ready(db);
      const row = await db.prepare('SELECT enabled, daily_limit FROM axi_keys WHERE code=?').bind(code).first();
      ok = !!(row && Number(row.enabled) === 1);
      limit = row ? normLimit(row.daily_limit) : 0;
    } catch (e) { ok = false; }
  }
  return json({ ok: true, valid: ok, limit: limit });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!await isAdmin(request)) return json({ ok: false, error: 'forbidden' }, 403);
  const db = env && env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 500);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }
  const action = String(body.action || 'get');

  await ready(db);

  if (action === 'set') {
    const code = String(body.code || '').trim();
    if (code.length < 4 || code.length > 40) return json({ ok: false, error: 'bad_code', msg: '激活码要 4 到 40 个字符' });
    const limit = normLimit(body.limit);
    await db.prepare('INSERT INTO axi_keys (code, enabled, created_at, daily_limit) VALUES (?,?,?,?) ON CONFLICT(code) DO UPDATE SET enabled=1, daily_limit=excluded.daily_limit').bind(code, 1, Date.now(), limit).run();
    return json({ ok: true, code: code, enabled: true, limit: limit });
  }

  if (action === 'random') {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    const limit = normLimit(body.limit);
    await db.prepare('INSERT INTO axi_keys (code, enabled, created_at, daily_limit) VALUES (?,?,?,?) ON CONFLICT(code) DO UPDATE SET enabled=1').bind(code, 1, Date.now(), limit).run();
    return json({ ok: true, code: code, enabled: true, limit: limit });
  }

  if (action === 'limit') {
    const code = String(body.code || '').trim();
    const limit = normLimit(body.limit);
    await db.prepare('UPDATE axi_keys SET daily_limit=? WHERE code=?').bind(limit, code).run();
    return json({ ok: true, code: code, limit: limit });
  }

  if (action === 'off') {
    const code = String(body.code || '').trim();
    await db.prepare('UPDATE axi_keys SET enabled=0 WHERE code=?').bind(code).run();
    return json({ ok: true, code: code, enabled: false });
  }

  if (action === 'on') {
    const code = String(body.code || '').trim();
    await db.prepare('UPDATE axi_keys SET enabled=1 WHERE code=?').bind(code).run();
    return json({ ok: true, code: code, enabled: true });
  }

  const rs = await db.prepare('SELECT code, enabled, created_at, daily_limit FROM axi_keys ORDER BY created_at DESC LIMIT 20').all();
  return json({ ok: true, keys: (rs && rs.results) || [] });
}
