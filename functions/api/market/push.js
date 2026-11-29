import { json, tokenOK, tables, now } from '../_tst_shared.js';
function day() { return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); }
export async function onRequestPost({ request, env }) {
  if (!tokenOK(request, env)) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  await tables(db);
  const ts = now();
  const d = day();
  const list = Array.isArray(bd.items) ? bd.items.slice(0, 60) : [];
  const stmts = [];
  for (const it of list) {
    const item = String((it && it.item) || '').trim().slice(0, 40);
    const buy = Math.round(Number(it && it.buy) || 0);
    if (!item || buy <= 0) continue;
    stmts.push(db.prepare('INSERT INTO mkt_price (item,buy,prev,day,ts) VALUES (?,?,?,?,?) ON CONFLICT(item) DO UPDATE SET prev=CASE WHEN mkt_price.day=? THEN mkt_price.prev ELSE mkt_price.buy END, buy=excluded.buy, day=excluded.day, ts=excluded.ts').bind(item, buy, buy, d, ts, d));
  }
  if (!stmts.length) return json({ ok: true, saved: 0 }, 200, request);
  try { await db.batch(stmts); return json({ ok: true, saved: stmts.length, day: d }, 200, request); }
  catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
