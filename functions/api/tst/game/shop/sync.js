import { json, tokenOK, tables, now } from '../../../_tst_shared.js';
export async function onRequestPost({ request, env }) {
  if (!tokenOK(request, env)) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  await tables(db);
  const ts = now();
  const list = Array.isArray(bd.items) ? bd.items.slice(0, 500) : [];
  const stmts = [];
  for (const it of list) {
    const id = String((it && it.id) || '').trim().slice(0, 80);
    if (!id) continue;
    stmts.push(db.prepare('INSERT INTO shop_item (id,name,category,material,stock,target,buy,sell,sell_only,ts) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,material=excluded.material,stock=excluded.stock,target=excluded.target,buy=excluded.buy,sell=excluded.sell,sell_only=excluded.sell_only,ts=excluded.ts').bind(id, String((it.name) || '').slice(0, 80), String((it.category) || '').slice(0, 40), String((it.material) || '').slice(0, 60), Math.round(Number(it.stock) || 0), Math.round(Number(it.targetStock) || 0), Number(it.buy) || 0, Number(it.sell) || 0, it.sellOnly ? 1 : 0, ts));
  }
  if (!stmts.length) return json({ ok: true, saved: 0 }, 200, request);
  try { await db.batch(stmts); return json({ ok: true, saved: stmts.length }, 200, request); }
  catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
