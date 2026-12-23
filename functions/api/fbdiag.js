function json(o, s) {
  return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
const KEY_FALLBACK = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';

export async function onRequest(context) {
  const req = context.request;
  const env = context.env || {};
  const key = String(req.headers.get('x-tst-key') || '');
  if (key !== ((env && env.TST_TOKEN) || KEY_FALLBACK)) return json({ ok: false, error: 'forbidden' }, 403);

  const out = { ok: true, mail: {}, counts: {}, cols: {} };
  out.mail.hasResend = !!String(env.RESEND_KEY || '').trim();
  out.mail.hasBrevo = !!String(env.BREVO_KEY || '').trim();
  out.mail.hasSendgrid = !!String(env.SENDGRID_KEY || '').trim();
  out.mail.hasSmtp = !!String(env.SMTP_URL || '').trim();
  out.mail.from = String(env.MAIL_FROM || '(默认)');
  out.mail.fromAddr = String(env.MAIL_FROM_ADDR || '(未设)');
  out.mail.replyTo = String(env.MAIL_REPLY_TO || '(未设)');

  const DB = env.TST_DB;
  if (!DB) return json(Object.assign(out, { error: 'no_db' }));
  const t = await DB.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
  const names = ((t && t.results) || []).map(function (x) { return x.name; });
  out.tables = names;
  const watch = names.filter(function (n) { return /fb|feed|report|appeal|outbox|mail|msg|suggest|idea/i.test(n); });
  for (const n of watch) {
    try {
      const c = await DB.prepare('SELECT COUNT(*) AS n FROM "' + n + '"').first();
      out.counts[n] = c && c.n;
    } catch (e) {
      out.counts[n] = 'ERR';
    }
    try {
      const p = await DB.prepare('PRAGMA table_info("' + n + '")').all();
      out.cols[n] = ((p && p.results) || []).map(function (x) { return x.name; }).join(',');
    } catch (e) {}
  }
  return json(out);
}
