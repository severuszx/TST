/* 举报提交：支持最多 3 张截图（data URL，单张 base64 不超过 1.3MB），记录举报人邮箱供后台回复 */

const AUTH_ME = 'https://theslowtidefk.pages.dev/api/me';

function cors(request) {
  const origin = (request && request.headers.get('Origin')) || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.indexOf(origin) >= 0 ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  };
}
function json(o, s, request) {
  return new Response(JSON.stringify(o), {
    status: s || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) }
  });
}

export async function onRequest(context) {
  const request = context.request;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, request);

  const env = context.env || {};
  const DB = env.TST_DB;
  if (!DB) return json({ ok: false, error: 'no_db' }, 200, request);

  let bd = {};
  try { bd = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }

  const target = String(bd.target || '').trim().slice(0, 24);
  const kind = String(bd.kind || '').trim().slice(0, 12);
  const detail = String(bd.detail || '').trim().slice(0, 240);
  if (!target) return json({ ok: false, error: 'need_target' }, 200, request);
  if (detail.length < 4) return json({ ok: false, error: 'reason_too_short' }, 200, request);
  const reason = (kind ? '【' + kind + '】' : '') + detail;

  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return json({ ok: false, error: 'login_required' }, 401, request);
  let by = '', email = '';
  try {
    const r = await fetch(AUTH_ME, { headers: { Authorization: 'Bearer ' + tk } });
    const d = await r.json();
    if (d && d.ok) {
      by = String(d.nickname || (d.email || '').split('@')[0] || '').trim().slice(0, 24);
      email = String(d.email || '').trim().slice(0, 120);
    }
  } catch (e) { by = ''; }
  if (!by) return json({ ok: false, error: 'login_required' }, 401, request);

  const list = Array.isArray(bd.images) ? bd.images.slice(0, 3) : [];
  const imgs = [];
  for (let i = 0; i < list.length && imgs.length < 3; i++) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(list[i] || ''));
    if (!m) return json({ ok: false, error: 'bad_image' }, 200, request);
    if (m[2].length > 1300000) return json({ ok: false, error: 'image_too_large' }, 200, request);
    imgs.push({ mime: m[1], data: m[2] });
  }

  try {
    await DB.prepare('CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, by_name TEXT, target TEXT, reason TEXT, snapshot TEXT)').run();
    await DB.prepare('CREATE TABLE IF NOT EXISTS report_imgs (id INTEGER PRIMARY KEY AUTOINCREMENT, report_id INTEGER, mime TEXT, data TEXT, ts INTEGER)').run();
    await DB.prepare('CREATE TABLE IF NOT EXISTS report_meta (report_id INTEGER PRIMARY KEY, by_name TEXT, by_email TEXT, status TEXT, reply TEXT, replied_ts INTEGER, mail_state TEXT, mail_ts INTEGER)').run();
  } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }

  let snap = [];
  try {
    const r = await DB.prepare('SELECT ts,src,name,msg FROM chat WHERE name=? ORDER BY id DESC LIMIT 30').bind(target).all();
    snap = ((r && r.results) || []).slice().reverse();
  } catch (e) { snap = []; }

  const now = Math.floor(Date.now() / 1000);
  let rid = 0;
  try {
    const ins = await DB.prepare('INSERT INTO reports (ts,by_name,target,reason,snapshot) VALUES (?,?,?,?,?)')
      .bind(now, by, target, reason, JSON.stringify(snap)).run();
    rid = Number((ins && ins.meta && ins.meta.last_row_id) || 0);
    if (!rid) {
      const last = await DB.prepare('SELECT id FROM reports WHERE by_name=? ORDER BY id DESC LIMIT 1').bind(by).first();
      rid = Number((last && last.id) || 0);
    }
    await DB.prepare('INSERT OR REPLACE INTO report_meta (report_id,by_name,by_email,status,reply,replied_ts,mail_state,mail_ts) VALUES (?,?,?,?,?,?,?,?)')
      .bind(rid, by, email, 'pending', '', 0, '', 0).run();
    for (let i = 0; i < imgs.length; i++) {
      await DB.prepare('INSERT INTO report_imgs (report_id,mime,data,ts) VALUES (?,?,?,?)')
        .bind(rid, imgs[i].mime, imgs[i].data, now).run();
    }
  } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }

  return json({ ok: true, id: rid, images: imgs.length, email: !!email }, 200, request);
}
