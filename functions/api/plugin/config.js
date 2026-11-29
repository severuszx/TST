import { json, adminOK, serverOK, read, merge, ensure, DEFAULT_CONFIG } from '../_plugin_shared.js';
const SERVER = 'theslowtide';
export async function onRequestGet({ request, env }) {
  const server = new URL(request.url).searchParams.get('server') || SERVER;
  if (!(serverOK(request, env) || await adminOK(request, env))) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json(DEFAULT_CONFIG, 200, request);
  const saved = await read(db, server);
  return json(merge(DEFAULT_CONFIG, saved), 200, request);
}
export async function onRequestPost({ request, env }) {
  if (!(await adminOK(request, env))) return json({ ok: false, error: 'forbidden' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 200, request);
  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
  const server = String(body.server || SERVER).slice(0, 40);
  const cfg = merge(DEFAULT_CONFIG, body.config || body);
  await ensure(db);
  await db.prepare('INSERT INTO plugin_config (server,data,ts) VALUES (?,?,?) ON CONFLICT(server) DO UPDATE SET data=excluded.data, ts=excluded.ts').bind(server, JSON.stringify(cfg), Math.floor(Date.now() / 1000)).run();
  return json({ ok: true, config: cfg }, 200, request);
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
