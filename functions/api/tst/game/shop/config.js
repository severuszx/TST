import { json, tokenOK, tables } from '../../../_tst_shared.js';
export async function onRequestGet({ request, env }) {
  if (!tokenOK(request, env)) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: true, items: {} }, 200, request);
  await tables(db);
  try {
    const rows = await db.prepare('SELECT id,buy,sell FROM shop_item LIMIT 500').all();
    const items = {};
    for (const r of (rows.results || [])) items[r.id] = { 'base-buy': Number(r.buy) || 0, 'base-sell': Number(r.sell) || 0 };
    return json({ ok: true, items: items }, 200, request);
  } catch (e) { return json({ ok: true, items: {} }, 200, request); }
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
