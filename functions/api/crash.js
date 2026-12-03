const KEY = 'tstK7Qm2xR9';

export async function onRequestPost({ request, env }) {
  const DB = env.TST_DB;
  if (!DB) return j({ ok: false, error: 'no_db' });
  let b = {};
  try { b = await request.json(); } catch (e) { return j({ ok: false, error: 'bad_json' }, 400); }
  const tag = String(b.tag || '').slice(0, 40);
  const msg = String(b.msg || '').slice(0, 200);
  const stack = String(b.stack || '').slice(0, 6000);
  const ver = String(b.ver || '').slice(0, 20);
  const device = String(b.device || '').slice(0, 80);
  if (!stack && !msg) return j({ ok: false, error: 'empty' }, 400);
  try {
    await DB.prepare('CREATE TABLE IF NOT EXISTS crash (id INTEGER PRIMARY KEY AUTOINCREMENT, tag TEXT, msg TEXT, stack TEXT, ver TEXT, device TEXT, created_at INTEGER)').run();
    await DB.prepare('INSERT INTO crash (tag,msg,stack,ver,device,created_at) VALUES (?,?,?,?,?,?)')
      .bind(tag, msg, stack, ver, device, Math.floor(Date.now() / 1000)).run();
    return j({ ok: true });
  } catch (e) { return j({ ok: false, error: 'db_error' }); }
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  if (u.searchParams.get('key') !== KEY) return j({ ok: false }, 403);
  const DB = env.TST_DB;
  if (!DB) return j({ ok: false, error: 'no_db' });
  try {
    const rs = await DB.prepare('SELECT id,tag,msg,ver,device,created_at,stack FROM crash ORDER BY id DESC LIMIT 20').all();
    return j({ ok: true, rows: rs.results || [] });
  } catch (e) { return j({ ok: false, error: 'db_error' }); }
}

function j(o, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } }); }
