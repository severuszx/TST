export async function onRequestGet({ request, env }) {
  const DB = env.TST_DB;
  if (!DB) return j({ ok: false, error: 'no_db', items: [] });
  const t = ((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
  let nick = '';
  try {
    if (t) {
      const r1 = await DB.prepare('SELECT nick FROM sessions WHERE token=?').bind(t).first();
      nick = (r1 && r1.nick) || '';
      if (!nick) {
        const r2 = await DB.prepare('SELECT nick FROM users WHERE token=?').bind(t).first();
        nick = (r2 && r2.nick) || '';
      }
    }
  } catch (e) {}
  if (!nick) return j({ ok: false, error: 'login_required', items: [] }, 401);
  try {
    const rs = await DB.prepare('SELECT id,kind,title,status,created_at FROM feedback WHERE nick=? ORDER BY id DESC LIMIT 20').bind(nick).all();
    return j({ ok: true, items: ((rs && rs.results) || []).map(function (r) { return { id: r.id, kind: r.kind, title: r.title, status: r.status, at: r.created_at }; }) });
  } catch (e) { return j({ ok: true, items: [] }); }
}
function j(o, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } }); }
