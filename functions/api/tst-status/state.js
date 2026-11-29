export async function onRequestGet({ request, env }) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': request.headers.get('Origin') || 'https://theslowtide.pages.dev' };
  let rec = null;
  try {
    const kv = env.SITE_CACHE || null;
    if (kv) {
      const raw = await kv.get('tst_status_v1');
      if (raw) rec = JSON.parse(raw);
    }
  } catch (e) {}
  if (!rec) return new Response(JSON.stringify({ ok: true, online: false, reason: 'no_data' }), { headers });
  const age = Date.now() - Number(rec.receivedAt || 0);
  const online = !rec.shutdown && age < 420000;
  const out = {
    ok: true,
    online: online,
    reason: online ? 'live' : (rec.shutdown ? 'shutdown' : 'stale'),
    name: rec.name || 'The Slow Tide',
    onlineCount: online ? Number(rec.online) || 0 : 0,
    max: Number(rec.max) || 0,
    version: rec.version || '',
    tps: rec.tps == null ? null : rec.tps,
    perf: rec.perf || null,
    players: online ? (rec.players || []) : [],
    receivedAt: rec.receivedAt,
    ageMs: age,
  };
  return new Response(JSON.stringify(out), { headers });
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': '*' } }); }
