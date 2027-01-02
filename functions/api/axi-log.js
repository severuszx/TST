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
  const url = new URL(request.url);
  const shareCode = String(url.searchParams.get('share') || '').trim();
  if (shareCode) {
    if (shareCode.length > 40) return json({ ok: false, error: 'bad_code' }, 400);
    if (!db) return json({ ok: true, share: shareCode, total: 0, sessions: [] });
    try {
      await db.prepare('CREATE TABLE IF NOT EXISTS axi_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT, role TEXT, content TEXT, ts INTEGER)').run();
      const base = 'share:' + shareCode.slice(0, 32);
      const prefix = base + ':';
      const rs = await db.prepare('SELECT account,role,content,ts FROM axi_msgs WHERE account LIKE ? OR account=? ORDER BY id ASC LIMIT 2000').bind(prefix + '%', base).all();
      const rows = (rs && rs.results) || [];
      const map = new Map();
      rows.forEach(function (r) {
        const acc = String(r.account || '');
        const sid = acc.indexOf(prefix) === 0 ? acc.slice(prefix.length) : 'default';
        let g = map.get(sid);
        if (!g) { g = { sid: sid, messages: [], first: Number(r.ts) || 0, last: Number(r.ts) || 0 }; map.set(sid, g); }
        g.messages.push({ role: r.role, content: r.content, ts: r.ts });
        if (!g.first || r.ts < g.first) g.first = r.ts;
        if (!g.last || r.ts > g.last) g.last = r.ts;
      });
      const sessions = Array.from(map.values()).map(function (g) {
        return { sid: g.sid, count: g.messages.length, first: g.first, last: g.last, messages: g.messages };
      }).sort(function (a, b) { return b.last - a.last; });
      return json({ ok: true, share: shareCode, total: rows.length, sessions: sessions });
    } catch (e) {
      return json({ ok: false, error: 'db' }, 500);
    }
  }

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