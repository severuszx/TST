function cors(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.includes(origin) ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };
}
function json(obj, status, request) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) } });
}
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db', points: [] }, 200, request);
  const hours = Math.min(24, Math.max(1, Number(url.searchParams.get('hours') || 24)));
  const since = Math.floor(Date.now() / 1000) - hours * 3600;
  try {
    const r = await db.prepare('SELECT ts,tps1,tps5,tps15,mspt,mem,memmax,online,maxp,chunks,entities,uptime FROM perf WHERE ts>=? ORDER BY ts ASC LIMIT 600').bind(since).all();
    return json({ ok: true, points: (r && r.results) || [], hours: hours }, 200, request);
  } catch (e) {
    return json({ ok: false, error: 'db_error', points: [] }, 200, request);
  }
}
export async function onRequestOptions(context) {
  return new Response(null, { headers: cors(context.request) });
}
