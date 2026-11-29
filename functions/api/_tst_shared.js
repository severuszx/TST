export const TST_TOKEN = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';
export function cors(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.includes(origin) ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };
}
export function json(obj, status, request) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) } });
}
export function tokenOK(request, env) {
  const k = String(request.headers.get('x-tst-key') || request.headers.get('x-server-token') || '');
  return !!k && k === (env.TST_TOKEN || env.TST_STATUS_TOKEN || TST_TOKEN);
}
export async function tables(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS mkt_coin (mc TEXT PRIMARY KEY, bal INTEGER, ts INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS mkt_price (item TEXT PRIMARY KEY, buy INTEGER, prev INTEGER, day TEXT, ts INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS shop_item (id TEXT PRIMARY KEY, name TEXT, category TEXT, material TEXT, stock INTEGER, target INTEGER, buy REAL, sell REAL, sell_only INTEGER, ts INTEGER)'),
  ]);
}
export function now() { return Math.floor(Date.now() / 1000); }
