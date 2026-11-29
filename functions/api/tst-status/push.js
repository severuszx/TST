import { json, tokenOK, now } from '../_tst_shared.js';
export async function onRequestPost({ request, env }) {
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  const k = String(bd.token || request.headers.get('x-server-token') || request.headers.get('x-tst-key') || '');
  const want = env.TST_TOKEN || env.TST_STATUS_TOKEN || '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';
  if (!k || k !== want) return json({ ok: false, error: 'bad_token' }, 403, request);
  const ts = now();
  const players = Array.isArray(bd.players) ? bd.players.slice(0, 64).map(p => ({ name: String((p && p.name) || '').slice(0, 32), uuid: String((p && p.uuid) || '').slice(0, 64), skin: (p && p.skin) ? String(p.skin).slice(0, 512) : null })).filter(p => p.name) : [];
  const rec = {
    name: String(bd.name || 'The Slow Tide').slice(0, 48),
    online: Number(bd.online) || 0,
    max: Number(bd.max) || 0,
    version: String(bd.version || '').slice(0, 32),
    tps: typeof bd.tps === 'number' ? bd.tps : null,
    shutdown: !!bd.shutdown,
    players: players,
    perf: bd.perf && typeof bd.perf === 'object' ? bd.perf : null,
    receivedAt: Date.now(),
  };
  const kv = env.SITE_CACHE || null;
  if (kv) await kv.put('tst_status_v1', JSON.stringify(rec), { expirationTtl: 3600 });
  const db = env.TST_DB;
  if (db) {
    try {
      await db.batch([
        db.prepare('CREATE TABLE IF NOT EXISTS perf (ts INTEGER, tps1 REAL, tps5 REAL, tps15 REAL, mspt REAL, mem REAL, memmax REAL, online INTEGER, maxp INTEGER, chunks INTEGER, entities INTEGER, uptime INTEGER)'),
        db.prepare('CREATE TABLE IF NOT EXISTS chat (ts INTEGER, src TEXT, name TEXT, msg TEXT)'),
        db.prepare('CREATE TABLE IF NOT EXISTS events (ts INTEGER, kind TEXT, actor TEXT, detail TEXT)'),
        db.prepare('CREATE TABLE IF NOT EXISTS logs (ts INTEGER, lvl TEXT, src TEXT, body TEXT)'),
      ]);
      const stmts = [];
      const p = rec.perf;
      if (p) stmts.push(db.prepare('INSERT INTO perf (ts,tps1,tps5,tps15,mspt,mem,memmax,online,maxp,chunks,entities,uptime) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(ts, Number(p.tps1) || 0, Number(p.tps5) || 0, Number(p.tps15) || 0, Number(p.mspt) || 0, Number(p.mem) || 0, Number(p.memmax) || 0, rec.online, rec.max, Number(p.chunks) || 0, Number(p.entities) || 0, Number(p.uptime) || 0));
      for (const c of (Array.isArray(bd.chat) ? bd.chat.slice(-40) : [])) {
        const nm = String((c && c.name) || '').slice(0, 32), ms = String((c && c.msg) || '').slice(0, 200);
        if (nm && ms) stmts.push(db.prepare('INSERT INTO chat (ts,src,name,msg) VALUES (?,?,?,?)').bind(Number(c.ts) || ts, 'game', nm, ms));
      }
      for (const v of (Array.isArray(bd.events) ? bd.events.slice(-20) : [])) stmts.push(db.prepare('INSERT INTO events (ts,kind,actor,detail) VALUES (?,?,?,?)').bind(Number(v.ts) || ts, String(v.kind || 'misc').slice(0, 24), String(v.actor || '').slice(0, 32), String(v.detail || '').slice(0, 300)));
      for (const l of (Array.isArray(bd.logs) ? bd.logs.slice(-120) : [])) stmts.push(db.prepare('INSERT INTO logs (ts,lvl,src,body) VALUES (?,?,?,?)').bind(Number(l.ts) || ts, String(l.lvl || 'INFO').slice(0, 8), String(l.src || '').slice(0, 40), String(l.body || '').slice(0, 500)));
      if (stmts.length) await db.batch(stmts);
    } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
  }
  return json({ ok: true, receivedAt: rec.receivedAt }, 200, request);
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
