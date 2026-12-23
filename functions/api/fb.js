const KEY_FALLBACK = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';
const KINDS = ['问题反馈', '功能建议', '内容纠错', '申诉', '其他'];
const STATUS = ['pending', 'reviewing', 'adopted', 'rejected', 'done'];
const MAIL_FROM_DEFAULT = 'The Slow Tide <no-reply@theslowtide.pages.dev>';
const BREVO_SENDER_FALLBACK = 'franklinlyons8866@outlook.com';
const LEGACY_EXPORT = 'https://theslowtidefk.pages.dev/api/fb-export?k=tst-fb-export-2026&table=Feedback&limit=1000';

function cors(request) {
  const origin = (request && request.headers.get('Origin')) || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.indexOf(origin) >= 0 ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  };
}
function json(obj, status, request) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) }
  });
}

function nowSec() { return Math.floor(Date.now() / 1000); }
function clip(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function tokenOf(request) {
  const a = request.headers.get('authorization') || '';
  return (a.replace(/^Bearer\s+/i, '') || request.headers.get('x-tst-token') || '').trim();
}
function keyOK(request, env) {
  const k = String(request.headers.get('x-tst-key') || '');
  const key = (env && env.TST_TOKEN) || KEY_FALLBACK;
  return !!k && k === key;
}
function adminNicks(env) {
  return String((env && env.FB_ADMINS) || 'severuszx').toLowerCase().split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}

async function whoIs(request, env) {
  const t = tokenOf(request);
  if (!t) return { nick: '', email: '', admin: false, token: '' };
  let nick = '', email = '', admin = false;
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/me', { headers: { Authorization: 'Bearer ' + t } });
    const d = await r.json();
    if (d && d.ok) {
      nick = clip(d.nickname || (d.email || '').split('@')[0] || '', 24);
      email = clip(d.email || '', 120);
      const role = String(d.role || '').toLowerCase();
      admin = !!(d.admin || d.is_admin || d.isAdmin || role === 'admin' || role === 'owner' || Number(d.level || 0) >= 9);
    }
  } catch (e) {}
  if (nick && adminNicks(env).indexOf(nick.toLowerCase()) >= 0) admin = true;
  return { nick: nick, email: email, admin: admin, token: t };
}

async function ensure(DB) {
  await DB.prepare("CREATE TABLE IF NOT EXISTS fb (id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT, email TEXT, kind TEXT, title TEXT, body TEXT, client TEXT, pub INTEGER DEFAULT 0, status TEXT DEFAULT 'pending', reply TEXT, mail TEXT, mail_at INTEGER, admin TEXT, created INTEGER, updated INTEGER)").run();
  await DB.prepare('CREATE INDEX IF NOT EXISTS fb_status ON fb(status)').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS fbconfig (k TEXT PRIMARY KEY, v TEXT)').run();
}

async function confGet(DB, name) {
  try {
    const r = await DB.prepare('SELECT v FROM fbconfig WHERE k=?').bind(name).first();
    return (r && r.v) || '';
  } catch (e) { return ''; }
}

async function confSet(DB, name, v) {
  await DB.prepare('CREATE TABLE IF NOT EXISTS fbconfig (k TEXT PRIMARY KEY, v TEXT)').run();
  await DB.prepare('INSERT INTO fbconfig (k,v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(name, String(v || '')).run();
}

function out(r) {
  return {
    id: r.id,
    nick: r.nick,
    kind: r.kind,
    title: r.title,
    body: r.body,
    client: r.client,
    pub: Number(r.pub || 0),
    status: r.status || 'pending',
    reply: r.reply || '',
    mail: r.mail || '',
    mailAt: Number(r.mail_at || 0),
    created: Number(r.created || 0),
    updated: Number(r.updated || 0)
  };
}

function statusTextOf(st) {
  return { adopted: '已采纳', done: '已处理完成', rejected: '未采纳', reviewing: '处理中' }[st] || '已处理';
}

function mailBody(row) {
  const statusText = statusTextOf(row.status);
  const reply = row.reply ? '<p style="margin:0 0 12px">处理说明：' + esc(row.reply) + '</p>' : '';
  return ''
    + '<div style="font:15px/1.8 -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#182522;max-width:560px">'
    + '<p style="margin:0 0 12px">你提交的反馈已有处理结果。</p>'
    + '<p style="margin:0 0 12px">标题：' + esc(row.title) + '<br>类型：' + esc(row.kind) + '<br>结果：' + statusText + '</p>'
    + reply
    + '<p style="margin:0 0 12px;color:#69766F">可在 <a href="https://theslowtide.pages.dev/?p=feedback" style="color:#182522">官网反馈页</a> 查看全部记录与状态。</p>'
    + '<p style="margin:16px 0 0;color:#69766F;font-size:13px">The Slow Tide · 此邮件由系统自动发送，无需回复。</p>'
    + '</div>';
}

async function sendResend(env, row) {
  const key = String((env && env.RESEND_KEY) || '').trim();
  if (!key) return null;
  const from = String((env && env.MAIL_FROM) || MAIL_FROM_DEFAULT);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({
        from: from,
        to: [String(row.email).trim()],
        subject: '反馈处理结果：' + clip(row.title, 40) + '（' + statusTextOf(row.status) + '）',
        html: mailBody(row)
      })
    });
    if (!r.ok) {
      const t = await r.text().catch(function () { return ''; });
      return { state: 'fail', detail: 'resend ' + (clip(t, 100) || ('HTTP ' + r.status)) };
    }
    return { state: 'sent', via: 'resend' };
  } catch (e) {
    return { state: 'fail', detail: 'resend ' + clip(String((e && e.message) || e), 100) };
  }
}

async function sendBrevo(env, DB, row) {
  const envKey = String((env && env.EMAIL_API_KEY) || '').trim();
  const key = envKey || (await confGet(DB, 'brevo_key'));
  if (!key) return null;
  const fromAddr = String((env && env.MAIL_FROM_ADDR) || '').trim() || (await confGet(DB, 'brevo_from')) || BREVO_SENDER_FALLBACK;
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: fromAddr, name: 'The Slow Tide' },
        to: [{ email: String(row.email).trim() }],
        subject: '反馈处理结果：' + clip(row.title, 40) + '（' + statusTextOf(row.status) + '）',
        htmlContent: mailBody(row)
      })
    });
    if (!r.ok) {
      const t = await r.text().catch(function () { return ''; });
      return { state: 'fail', detail: 'brevo ' + (clip(t, 100) || ('HTTP ' + r.status)) };
    }
    return { state: 'sent', via: 'brevo' };
  } catch (e) {
    return { state: 'fail', detail: 'brevo ' + clip(String((e && e.message) || e), 100) };
  }
}

async function sendMail(env, DB, row) {
  const to = String(row.email || '').trim();
  if (!to) return { state: 'no_mail_addr' };
  const viaResend = await sendResend(env, row);
  if (viaResend && viaResend.state === 'sent') return viaResend;
  const viaBrevo = await sendBrevo(env, DB, row);
  if (viaBrevo && viaBrevo.state === 'sent') return viaBrevo;
  if (viaBrevo && viaBrevo.state === 'fail') return viaBrevo;
  if (viaResend && viaResend.state === 'fail') return viaResend;
  return { state: 'no_key' };
}

const LEGACY_KIND = { bug: '问题反馈', suggest: '功能建议', content: '内容纠错', typo: '内容纠错', appeal: '申诉', other: '其他' };
const LEGACY_STATUS = { pending: 'pending', reviewing: 'reviewing', processing: 'reviewing', doing: 'reviewing', adopted: 'adopted', accepted: 'adopted', rejected: 'rejected', refused: 'rejected', done: 'done', finished: 'done', closed: 'done' };

function epochOf(str) {
  const s = String(str || '').trim();
  if (!s) return nowSec();
  const t = Date.parse(s.replace(' ', 'T') + (/[Zz]|[+-]\d\d:?\d\d$/.test(s) ? '' : 'Z'));
  return isFinite(t) ? Math.floor(t / 1000) : nowSec();
}

async function importLegacy(DB) {
  const r = await fetch(LEGACY_EXPORT, { headers: { 'cache-control': 'no-store' } });
  if (!r.ok) return { error: 'source_http_' + r.status };
  const d = await r.json();
  const rows = (d && d.rows) || [];
  let added = 0, skipped = 0;
  for (const x of rows) {
    const tag = 'legacy:' + String(x.no || x.id || '').slice(0, 40);
    const has = await DB.prepare('SELECT id FROM fb WHERE client=? LIMIT 1').bind(tag).first().catch(function () { return null; });
    if (has) { skipped++; continue; }
    const desc = String(x.description || '').replace(/\r/g, '');
    const firstLine = clip((desc.split('\n')[0] || ''), 80);
    const title = firstLine.length >= 2 ? firstLine : (clip(desc, 80) || '旧站反馈');
    const body = clip(desc, 1200);
    const kind = LEGACY_KIND[String(x.type || '').toLowerCase()] || '其他';
    const st = LEGACY_STATUS[String(x.status || '').toLowerCase()] || 'done';
    const contact = String(x.contact || '').trim();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? clip(contact, 120) : '';
    const gid = String(x.gameId || '').trim();
    const nick = gid && gid !== '-' ? clip(gid, 24) : '旧站提交';
    const created = epochOf(x.created_at);
    const reply = clip(x.reply || '', 300);
    const pub = Number(x.is_public || 0) ? 1 : 0;
    await DB.prepare('INSERT INTO fb (nick,email,kind,title,body,client,pub,status,reply,mail,created,updated,admin) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(nick, email, kind, title, body, tag, pub, st, reply, '', created, created, 'migrate').run();
    added++;
  }
  return { added: added, skipped: skipped, total: rows.length };
}

export async function onRequest(context) {
  try {
    return await run(context);
  } catch (e) {
    return json({ ok: false, error: 'exception', msg: String((e && e.message) || e).slice(0, 200) }, 500, context.request);
  }
}

async function run(context) {
  const request = context.request;
  const env = context.env || {};
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });

  const DB = env.TST_DB;
  if (!DB) return json({ ok: false, error: 'no_db', msg: '数据库未连接，暂时无法读写反馈' }, 200, request);

  const url = new URL(request.url);
  const op = String(url.searchParams.get('op') || '').trim();

  try { await ensure(DB); } catch (e) { return json({ ok: false, error: 'db_error', msg: '反馈表初始化失败，请检查数据库绑定' }, 200, request); }

  /* ---------- 提交 ---------- */
  if (request.method === 'POST' && !op) {
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json', msg: '提交内容格式不正确' }, 400, request); }
    const me = await whoIs(request, env);
    if (!me.nick) return json({ ok: false, error: 'login_required', msg: '发布反馈需要登录官网账号' }, 401, request);
    const kind = KINDS.indexOf(clip(b.kind, 20)) >= 0 ? clip(b.kind, 20) : '其他';
    const title = clip(b.title, 80);
    const body = clip(b.body, 1200);
    const client = clip(b.client, 40);
    const pub = b.pub ? 1 : 0;
    if (title.length < 2) return json({ ok: false, error: 'title_too_short', msg: '标题至少 2 个字' }, 200, request);
    if (body.length < 6) return json({ ok: false, error: 'body_too_short', msg: '描述至少 6 个字，写清时间、位置和具体现象' }, 200, request);
    const last = await DB.prepare('SELECT created FROM fb WHERE nick=? ORDER BY id DESC LIMIT 1').bind(me.nick).first().catch(function () { return null; });
    if (last && nowSec() - Number(last.created || 0) < 60) return json({ ok: false, error: 'slow_down', msg: '同一账号一分钟内只能提交一条' }, 200, request);
    const t = nowSec();
    const email = me.email || clip(b.email, 120);
    const ins = await DB.prepare('INSERT INTO fb (nick,email,kind,title,body,client,pub,status,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(me.nick, email, kind, title, body, client, pub, 'pending', t, t).run();
    return json({ ok: true, id: (ins.meta && ins.meta.last_row_id) || 0, status: 'pending', mail: email ? 'pending' : 'no_mail_addr' }, 200, request);
  }

  /* ---------- 我的反馈 ---------- */
  if (request.method === 'GET' && url.searchParams.get('mine')) {
    const me = await whoIs(request, env);
    if (!me.nick) return json({ ok: false, error: 'login_required', msg: '登录后才能查看自己的反馈' }, 401, request);
    const r = await DB.prepare('SELECT * FROM fb WHERE nick=? ORDER BY id DESC LIMIT 50').bind(me.nick).all();
    return json({ ok: true, list: ((r && r.results) || []).map(out), email: me.email ? me.email.replace(/^(.).*@/, '$1***@') : '' }, 200, request);
  }

  /* ---------- 公开反馈 ---------- */
  if (request.method === 'GET' && url.searchParams.get('list')) {
    const r = await DB.prepare("SELECT * FROM fb WHERE pub=1 AND status IN ('adopted','done') ORDER BY id DESC LIMIT 30").all();
    return json({ ok: true, list: ((r && r.results) || []).map(out) }, 200, request);
  }

  /* ---------- 后台：列表 ---------- */
  if (request.method === 'GET' && op === 'admin') {
    const me = await whoIs(request, env);
    if (!me.admin && !keyOK(request, env)) return json({ ok: false, error: 'forbidden', msg: '当前账号没有反馈处理权限' }, 403, request);
    const st = String(url.searchParams.get('st') || '').trim();
    const q = STATUS.indexOf(st) >= 0
      ? DB.prepare('SELECT * FROM fb WHERE status=? ORDER BY id ASC LIMIT 300').bind(st)
      : DB.prepare('SELECT * FROM fb ORDER BY id DESC LIMIT 300');
    const r = await q.all();
    const rows = (r && r.results) || [];
    const cnt = {};
    try {
      const c = await DB.prepare('SELECT status, COUNT(*) AS n FROM fb GROUP BY status').all();
      ((c && c.results) || []).forEach(function (x) { cnt[x.status] = Number(x.n || 0); });
    } catch (e) {}
    return json({ ok: true, who: me.nick, admin: me.admin, counts: cnt, list: rows.map(out) }, 200, request);
  }

  /* ---------- 后台：迁移旧反馈 ---------- */
  if (request.method === 'POST' && op === 'import') {
    const me = await whoIs(request, env);
    if (!me.admin && !keyOK(request, env)) return json({ ok: false, error: 'forbidden', msg: '当前账号没有反馈处理权限' }, 403, request);
    try {
      const res = await importLegacy(DB);
      if (res.error) return json({ ok: false, error: res.error, msg: '旧反馈来源读取失败，稍后重试' }, 200, request);
      return json({ ok: true, added: res.added, skipped: res.skipped, total: res.total }, 200, request);
    } catch (e) {
      return json({ ok: false, error: 'import_failed', msg: String((e && e.message) || e).slice(0, 160) }, 200, request);
    }
  }

  /* ---------- 后台：写入发信配置 ---------- */
  if (request.method === 'POST' && op === 'setconf') {
    if (!keyOK(request, env)) return json({ ok: false, error: 'forbidden', msg: '该操作需要管理密钥' }, 403, request);
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json', msg: '配置内容格式不正确' }, 400, request); }
    const allow = { brevo_key: 1, brevo_from: 1 };
    let n = 0;
    for (const k of Object.keys(b || {})) {
      if (!allow[k]) continue;
      await confSet(DB, k, clip(b[k], 400));
      n++;
    }
    return json({ ok: n > 0, saved: n, key: (await confGet(DB, 'brevo_key')) ? 'set' : 'empty', from: await confGet(DB, 'brevo_from') }, 200, request);
  }

  /* ---------- 后台：发信自检 ---------- */
  if (request.method === 'POST' && op === 'mailtest') {
    const me = await whoIs(request, env);
    if (!me.admin && !keyOK(request, env)) return json({ ok: false, error: 'forbidden', msg: '当前账号没有反馈处理权限' }, 403, request);
    let b = {};
    try { b = await request.json(); } catch (e) {}
    const to = clip(b.to || (await confGet(DB, 'brevo_from')) || BREVO_SENDER_FALLBACK, 120);
    const mail = await sendMail(env, DB, { email: to, title: '邮件通道自检', kind: '系统', status: 'done', reply: '这是一封自检邮件，收到即表示反馈结果通知可正常发送。' });
    return json({ ok: mail.state === 'sent', to: to, mail: mail.state, via: mail.via || '', detail: mail.detail || '' }, 200, request);
  }

  /* ---------- 后台：处理 ---------- */
  if (request.method === 'POST' && (op === 'set' || op === 'resend')) {
    const me = await whoIs(request, env);
    if (!me.admin && !keyOK(request, env)) return json({ ok: false, error: 'forbidden', msg: '当前账号没有反馈处理权限' }, 403, request);
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json', msg: '处理内容格式不正确' }, 400, request); }
    const id = Number(b.id || 0);
    if (!id) return json({ ok: false, error: 'bad_id', msg: '缺少反馈编号' }, 200, request);
    const row = await DB.prepare('SELECT * FROM fb WHERE id=?').bind(id).first();
    if (!row) return json({ ok: false, error: 'not_found', msg: '该反馈不存在，可能已被删除' }, 200, request);

    if (op === 'set') {
      const st = String(b.status || '').trim();
      if (STATUS.indexOf(st) < 0) return json({ ok: false, error: 'bad_status', msg: '状态值不合法' }, 200, request);
      const reply = clip(b.reply, 300);
      if ((st === 'rejected' || st === 'adopted' || st === 'done') && reply.length < 4) {
        return json({ ok: false, error: 'need_reply', msg: '判定为采纳、未采纳或已完成时，处理说明至少 4 个字，会一并发送给提交人' }, 200, request);
      }
      const t = nowSec();
      await DB.prepare('UPDATE fb SET status=?, reply=?, admin=?, updated=? WHERE id=?').bind(st, reply, me.nick || 'key', t, id).run();
      row.status = st;
      row.reply = reply;
      let mail = { state: 'skipped' };
      if (b.notify) {
        mail = await sendMail(env, DB, row);
        await DB.prepare('UPDATE fb SET mail=?, mail_at=? WHERE id=?').bind(mail.state, t, id).run();
      }
      return json({ ok: true, mail: mail.state, via: mail.via || '', detail: mail.detail || '' }, 200, request);
    }

    const mail = await sendMail(env, DB, row);
    await DB.prepare('UPDATE fb SET mail=?, mail_at=? WHERE id=?').bind(mail.state, nowSec(), id).run();
    return json({ ok: true, mail: mail.state, via: mail.via || '', detail: mail.detail || '' }, 200, request);
  }

  return json({ ok: false, error: 'bad_request', msg: '请求不被支持' }, 400, request);
}
