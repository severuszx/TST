import { json, adminOK } from '../_plugin_shared.js';
export async function onRequestGet({ request, env }) {
  if (!(await adminOK(request, env))) return json({ ok: false, error: 'forbidden', logs: [] }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db', logs: [] }, 200, request);
  const url = new URL(request.url);
  const lvl = String(url.searchParams.get('level') || '').toUpperCase().slice(0, 8);
  const q = String(url.searchParams.get('q') || '').slice(0, 60);
  const limit = Math.min(2000, Math.max(20, Number(url.searchParams.get('limit') || 300)));
  let sql = 'SELECT ts,lvl,src,body FROM logs';
  const cond = [];
  if (['WARN', 'ERROR', 'INFO'].includes(lvl)) cond.push('lvl=?');
  if (q) cond.push('body LIKE ?');
  if (cond.length) sql += ' WHERE ' + cond.join(' AND ');
  sql += ' ORDER BY id DESC LIMIT ' + limit;
  try {
    const stmt = db.prepare(sql);
    const binds = [];
    if (['WARN', 'ERROR', 'INFO'].includes(lvl)) binds.push(lvl);
    if (q) binds.push('%' + q + '%');
    const r = await (binds.length ? stmt.bind(...binds) : stmt).all();
    return json({ ok: true, logs: r.results || [] }, 200, request);
  } catch (e) { return json({ ok: false, error: 'db_error', logs: [] }, 200, request); }
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
