const ME_URL = 'https://theslowtidefk.pages.dev/api/me';

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }, extra || {}),
  });
}

async function accountOf(request) {
  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return '';
  try {
    const r = await fetch(ME_URL, { headers: { Authorization: 'Bearer ' + tk } });
    const d = await r.json();
    if (d && d.ok) {
      const mail = String(d.email || '').trim().toLowerCase();
      if (mail) return mail;
      const nick = String(d.nickname || '').trim().toLowerCase();
      return nick ? 'nick:' + nick : '';
    }
  } catch (e) { }
  return '';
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

export async function onRequestGet(context) {
  const { request, env } = context;
  const account = await accountOf(request);
  if (!account) return json({ ok: false, error: 'login_required' }, 401);
  if (!await isAdmin(request)) return json({ ok: false, error: 'forbidden' }, 403);

  const db = env && env.TST_DB;
  if (!db) return json({ ok: true, messages: [] });
  try {
    await db.prepare('CREATE TABLE IF NOT EXISTS axi_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT, role TEXT, content TEXT, ts INTEGER)').run();
    const rs = await db.prepare('SELECT role,content,ts FROM axi_msgs WHERE account=? ORDER BY id ASC LIMIT 2000').bind(account).all();
    const rows = (rs && rs.results) || [];
    return json({ ok: true, count: rows.length, messages: rows.map(function (r) { return { role: r.role, content: r.content, ts: r.ts }; }) });
  } catch (e) {
    return json({ ok: false, error: 'db' }, 500);
  }
}
