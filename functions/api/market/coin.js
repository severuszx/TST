import { json, tokenOK, tables, now } from '../_tst_shared.js';
export async function onRequestPost({ request, env }) {
  if (!tokenOK(request, env)) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  await tables(db);
  const ts = now();
  const list = Array.isArray(bd.players) ? bd.players.slice(0, 200) : [];
  const stmts = [];
  for (const p of list) {
    const mc = String((p && p.mc) || '').slice(0, 32);
    if (!mc) continue;
    const bal = Math.round(Number(p.balance) || 0);
    stmts.push(db.prepare('INSERT INTO mkt_coin (mc,bal,ts) VALUES (?,?,?) ON CONFLICT(mc) DO UPDATE SET bal=excluded.bal, ts=excluded.ts').bind(mc, bal, ts));
  }
  if (!stmts.length) return json({ ok: true, saved: 0 }, 200, request);
  try { await db.batch(stmts); return json({ ok: true, saved: stmts.length }, 200, request); }
  catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
