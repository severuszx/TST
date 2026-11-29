function cors(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.includes(origin) ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };
}
function json(obj, status, request) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) } });
}
const OK = ['say','tell','msg','broadcast','tps','list','time','weather','gamemode','tp','tphere','tpa','tpahere','tpaccept','tpdeny','tpcancel','tpacancel','back','spawn','home','sethome','warp','give','whitelist','kick','ban','unban','pardon','gamerule','save-all','save-off','save-on','difficulty','enchant','xp','effect','clear','spawnpoint','setworldspawn','title','playsound','seed','kickall'];
function allowed(cmd) {
  const base = String(cmd || '').trim().replace(/^\//, '').split(/\s+/)[0].toLowerCase();
  return !!base && OK.includes(base);
}
async function isAdmin(request, env) {
  const pw = request.headers.get('x-admin-pw') || '';
  if (pw && (pw === env.SITE_ADMIN_PWD || pw === env.ADMIN_PWD)) return true;
  const auth = request.headers.get('Authorization') || '';
  const tk = auth.replace(/^Bearer\s+/i, '');
  if (!tk) return false;
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/me', { headers: { Authorization: 'Bearer ' + tk } });
    const d = await r.json();
    return !!(d && d.ok && Number(d.admin_level || 0) >= 1);
  } catch (e) { return false; }
}
export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await isAdmin(request, env))) return json({ ok: false, error: 'forbidden' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  const cmd = String(bd.cmd || '').trim().replace(/^\//, '').slice(0, 200);
  if (!cmd) return json({ ok: false, error: 'empty' }, 200, request);
  if (!allowed(cmd)) return json({ ok: false, error: 'command_blocked' }, 200, request);
  try {
    await db.prepare('INSERT INTO outbox (ts,kind,payload,state) VALUES (?,?,?,0)').bind(Math.floor(Date.now() / 1000), 'cmd', JSON.stringify({ cmd: cmd, by: '控制台' })).run();
    return json({ ok: true }, 200, request);
  } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
}
export async function onRequestOptions(context) {
  return new Response(null, { headers: cors(context.request) });
}
