export const DEFAULT_CONFIG = {
  tab: { enabled: true, header: '§6§lThe Slow Tide', footer: '§7官网：theslowtide.pages.dev', announcements: [] },
  scoreboard: {
    enabled: true,
    title: '§6§lThe Slow Tide',
    lines: ['§6金币: §f%vault_eco_balance%', '§b官网积分: §f%web_points%', '§e延迟: §f%ping%ms', '§a在线: §f%statistic_hours_played% 小时', '', '§d官网公告: §f%web_announcement%', '§6全服首富: §f%web_richest_player%', '', '§7输入 §f/menu §7打开菜单']
  },
  bossbar: { enabled: false, title: '§c⚔ 裂痕杯倒计时 %bossbar_left%', seconds: 600, color: 'RED', style: 'SOLID' }
};
export function cors(request) {
  const o = request.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': o || '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': '*' };
}
export function json(obj, status, request) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) } });
}
function b64d(s) {
  let t = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  return Uint8Array.from(atob(t), c => c.charCodeAt(0));
}
async function sha256hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function verifyToken(tk) {
  const parts = String(tk || '').split('.');
  if (parts.length !== 2) return null;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('tst-auth-slowtide-2026'), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('HMAC', key, b64d(parts[1]), b64d(parts[0]));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(b64d(parts[0])));
    if (p.exp && p.exp < Math.floor(Date.now() / 1000)) return null;
    return p;
  } catch (e) { return null; }
}
async function upstreamAdmin(tk, env) {
  const kv = env.SITE_CACHE || null;
  let key = '';
  try { key = 'adm:' + (await sha256hex(tk)); if (kv && await kv.get(key)) return true; } catch (e) {}
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/admin-users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ action: 'whoami' }),
      cf: { cacheTtl: 0 }
    });
    const j = await r.json().catch(function () { return null; });
    const pass = !!(j && j.ok && Number(j.admin_level || 0) >= 1);
    if (pass && kv && key) { try { await kv.put(key, '1', { expirationTtl: 900 }); } catch (e) {} }
    return pass;
  } catch (e) { return false; }
}
export async function adminOK(request, env) {
  const pw = request.headers.get('x-admin-pw') || '';
  const want = env.SITE_ADMIN_PWD || 'WYJQQNDYWHM';
  if (pw && pw === want) return true;
  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk || !(await verifyToken(tk))) return false;
  return upstreamAdmin(tk, env);
}
export function serverOK(request, env) {
  const k = String(request.headers.get('x-server-token') || request.headers.get('x-tst-key') || '');
  return !!k && k === (env.TST_TOKEN || env.TST_STATUS_TOKEN || '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7');
}
export async function ensure(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS plugin_config (server TEXT PRIMARY KEY, data TEXT, ts INTEGER)').run();
}
export async function read(db, server) {
  await ensure(db);
  const row = await db.prepare('SELECT data FROM plugin_config WHERE server=?').bind(server).first();
  if (!row || !row.data) return null;
  try { return JSON.parse(row.data); } catch (e) { return null; }
}
export function merge(base, saved) {
  const out = JSON.parse(JSON.stringify(base));
  if (!saved || typeof saved !== 'object') return out;
  for (const k of ['tab', 'scoreboard', 'bossbar']) {
    if (saved[k] && typeof saved[k] === 'object') out[k] = Object.assign(out[k], saved[k]);
  }
  return out;
}
