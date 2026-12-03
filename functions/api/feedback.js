export async function onRequestPost({ request, env }) {
  const DB = env.TST_DB;
  if (!DB) return j({ ok: false, error: 'no_db' });
  let b = {};
  try { b = await request.json(); } catch (e) { return j({ ok: false, error: 'bad_json' }, 400); }
  const nick = await nickOf(request, DB);
  if (!nick) return j({ ok: false, error: 'login_required' }, 401);
  const kind = String(b.type || '其他').slice(0, 20);
  const title = String(b.title || '').trim().slice(0, 80);
  const body = String(b.body || '').trim().slice(0, 1200);
  const contact = String(b.contact || '').trim().slice(0, 60);
  const client = String(b.client || '').slice(0, 40);
  if (title.length < 2) return j({ ok: false, error: 'title_too_short' });
  if (body.length < 6) return j({ ok: false, error: 'body_too_short' });
  try {
    await DB.prepare('CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT, kind TEXT, title TEXT, body TEXT, contact TEXT, client TEXT, status TEXT, created_at INTEGER)').run();
    const last = await DB.prepare('SELECT created_at FROM feedback WHERE nick=? ORDER BY id DESC LIMIT 1').bind(nick).first();
    if (last && Date.now() / 1000 - Number(last.created_at || 0) < 60) return j({ ok: false, error: 'slow_down' });
    await DB.prepare('INSERT INTO feedback (nick,kind,title,body,contact,client,status,created_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(nick, kind, title, body, contact, client, 'new', Math.floor(Date.now() / 1000)).run();
    return j({ ok: true });
  } catch (e) { return j({ ok: false, error: 'db_error' }); }
}
function j(o, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } }); }
async function nickOf(request, DB) {
  const a = request.headers.get('authorization') || '';
  const t = (a.replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
  if (!t) return '';
  try {
    const rs = await DB.prepare('SELECT nick FROM sessions WHERE token=?').bind(t).first();
    if (rs && rs.nick) return rs.nick;
    const r2 = await DB.prepare('SELECT nick FROM users WHERE token=?').bind(t).first();
    return (r2 && r2.nick) || '';
  } catch (e) { return ''; }
}
