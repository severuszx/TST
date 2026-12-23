function json(o, s) {
  return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
const KEY_FALLBACK = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';

export async function onRequest(context) {
  const req = context.request;
  const env = context.env || {};
  const key = String(req.headers.get('x-tst-key') || '');
  if (key !== ((env && env.TST_TOKEN) || KEY_FALLBACK)) return json({ ok: false, error: 'forbidden' }, 403);

  const out = { ok: true, mail: {}, tables: [], counts: {} };
  out.mail.hasKey = !!String(env.RESEND_KEY || '').trim();
  out.mail.keyLen = String(env.RESEND_KEY || '').trim().length;
  out.mail.from = String(env.MAIL_FROM || '(默认 no-reply@theslowtide.pages.dev)');

  if (out.mail.hasKey) {
    try {
      const r = await fetch('https://api.resend.com/domains', { headers: { authorization: 'Bearer ' + String(env.RESEND_KEY).trim() } });
      let d = null;
      try { d = await r.json(); } catch (e) {}
      out.mail.status = r.status;
      out.mail.domains = ((d && d.data) || []).map(function (x) { return { name: x.name, status: x.status }; });
      if (!r.ok) out.mail.detail = JSON.stringify(d).slice(0, 240);
    } catch (e) {
      out.mail.error = String((e && e.message) || e).slice(0, 160);
    }
  }

  const DB = env.TST_DB;
  if (!DB) {
    out.error = 'no_db';
    return json(out);
  }
  try {
    const t = await DB.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    out.tables = ((t && t.results) || []).map(function (x) { return x.name; });
  } catch (e) {
    out.tablesErr = String((e && e.message) || e).slice(0, 160);
  }
  const pairs = [['fb', 'fb'], ['feedback', 'feedback'], ['users', 'users']];
  for (const p of pairs) {
    try {
      const c = await DB.prepare('SELECT COUNT(*) AS n FROM ' + p[0]).first();
      out.counts[p[1]] = c && c.n;
    } catch (e) {
      out.counts[p[1]] = 'ERR ' + String((e && e.message) || e).slice(0, 80);
    }
  }
  try {
    const pl = await DB.prepare('PRAGMA table_info(feedback)').all();
    out.feedbackCols = ((pl && pl.results) || []).map(function (x) { return x.name; });
  } catch (e) {}
  try {
    const pl2 = await DB.prepare('PRAGMA table_info(fb)').all();
    out.fbCols = ((pl2 && pl2.results) || []).map(function (x) { return x.name; });
  } catch (e) {}
  return json(out);
}
