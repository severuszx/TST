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
  if (!rec || !rec.perf || !rec.max) {
    try {
      const db = env.TST_DB;
      if (db) {
        const row = await db.prepare('SELECT ts,tps1,tps5,tps15,mspt,mem,memmax,online,maxp,chunks,entities,uptime FROM perf ORDER BY ts DESC LIMIT 1').first();
        if (row && row.ts) {
          rec = rec || {};
          rec.receivedAt = Number(row.ts) * 1000;
          rec.online = Number(row.online) || 0;
          rec.max = Number(row.maxp) || 0;
          rec.tps = Number(row.tps1) || 0;
          rec.perf = { tps1: Number(row.tps1) || 0, tps5: Number(row.tps5) || 0, tps15: Number(row.tps15) || 0, mspt: Number(row.mspt) || 0, mem: Number(row.mem) || 0, memmax: Number(row.memmax) || 0, chunks: Number(row.chunks) || 0, entities: Number(row.entities) || 0, uptime: Number(row.uptime) || 0 };
        }
      }
    } catch (e) {}
  }
  if (!rec) return new Response(JSON.stringify({ ok: true, route: 'state-v3', online: false, reason: 'no_data' }), { headers });
  const age = Date.now() - Number(rec.receivedAt || 0);
  const online = !rec.shutdown && age < 420000;
  const out = {
    ok: true,
    route: 'state-v3',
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
