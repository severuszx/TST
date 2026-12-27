// 站内邮件：收件箱 / 已发送 / 未读计数 / 写信 / 删除。
// 与聊天私信分开：邮件有主题、可跨会话保留，收件箱按登录账号隔离。

const MAX_TO = 32;
const MAX_SUBJECT = 80;
const MAX_BODY = 8000;
const PER_HOUR = 30;

function json(o, st, request) {
  const origin = (request && request.headers.get('Origin')) || '*';
  return new Response(JSON.stringify(o), {
    status: st || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': origin,
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
    },
  });
}

async function ensure(DB) {
  await DB.batch([
    DB.prepare('CREATE TABLE IF NOT EXISTS mail (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, sender TEXT, recipient TEXT, subject TEXT, body TEXT, read_ts INTEGER, s_del INTEGER, r_del INTEGER, kind TEXT)'),
    DB.prepare('CREATE INDEX IF NOT EXISTS mail_to ON mail(recipient, id)'),
    DB.prepare('CREATE INDEX IF NOT EXISTS mail_from ON mail(sender, id)'),
  ]);
}

function token(request) {
  const a = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return (a || request.headers.get('x-tst-token') || '').trim();
}

async function who(DB, request) {
  const t = token(request);
  if (!t) return '';
  try {
    const r1 = await DB.prepare('SELECT nick FROM sessions WHERE token=?').bind(t).first();
    if (r1 && r1.nick) return r1.nick;
    const r2 = await DB.prepare('SELECT nick FROM users WHERE token=?').bind(t).first();
    if (r2 && r2.nick) return r2.nick;
  } catch (e) {}
  return '';
}

async function adminOK(request, env) {
  const k = String(request.headers.get('x-tst-key') || '').trim();
  const p = String(env.ADMIN_PWD || env.SITE_ADMIN_PWD || '');
  return !!k && (k === String(env.TST_TOKEN || '') || (p && k === p));
}

function preview(body) {
  const s = String(body || '').replace(/\s+/g, ' ').trim();
  return s.length > 60 ? s.slice(0, 60) + '…' : s;
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return json({ ok: true }, 200, request);
  const DB = env.TST_DB;
  if (!DB) return json({ ok: false, error: 'no_db' }, 200, request);
  const sub = url.pathname.replace(/^\/api\/mail\/?/, '').replace(/\/$/, '');
  try {
    await ensure(DB);
  } catch (e) {
    return json({ ok: false, error: 'db_init_failed' }, 200, request);
  }

  const me = await who(DB, request);

  if (sub === 'unread') {
    if (!me) return json({ ok: false, error: 'login_required', unread: 0 }, 401, request);
    const r = await DB.prepare('SELECT COUNT(*) AS c FROM mail WHERE recipient=? AND read_ts=0 AND r_del=0').bind(me).first();
    return json({ ok: true, unread: (r && r.c) || 0, nick: me }, 200, request);
  }

  if (sub === 'list') {
    if (!me) return json({ ok: false, error: 'login_required', items: [] }, 401, request);
    const box = url.searchParams.get('box') === 'sent' ? 'sent' : 'inbox';
    const before = parseInt(url.searchParams.get('before') || '0', 10) || 0;
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '20', 10) || 20, 1), 50);
    const col = box === 'sent' ? 'sender' : 'recipient';
    const del = box === 'sent' ? 's_del' : 'r_del';
    const sql = before > 0
      ? `SELECT id,ts,sender,recipient,subject,body,read_ts,kind FROM mail WHERE ${col}=? AND ${del}=0 AND id<? ORDER BY id DESC LIMIT ?`
      : `SELECT id,ts,sender,recipient,subject,body,read_ts,kind FROM mail WHERE ${col}=? AND ${del}=0 ORDER BY id DESC LIMIT ?`;
    const stmt = before > 0 ? DB.prepare(sql).bind(me, before, limit) : DB.prepare(sql).bind(me, limit);
    const rs = await stmt.all();
    const items = ((rs && rs.results) || []).map(function (r) {
      return {
        id: r.id,
        at: r.ts,
        from: r.sender,
        to: r.recipient,
        subject: r.subject || '(无主题)',
        preview: preview(r.body),
        read: Number(r.read_ts) > 0,
        kind: r.kind || 'user',
        box: box,
      };
    });
    return json({ ok: true, box: box, items: items, has_more: items.length >= limit, nick: me }, 200, request);
  }

  if (sub === 'item') {
    if (!me) return json({ ok: false, error: 'login_required' }, 401, request);
    const id = parseInt(url.searchParams.get('id') || '0', 10) || 0;
    if (!id) return json({ ok: false, error: 'bad_id' }, 200, request);
    const r = await DB.prepare('SELECT id,ts,sender,recipient,subject,body,read_ts,s_del,r_del,kind FROM mail WHERE id=?').bind(id).first();
    if (!r) return json({ ok: false, error: 'not_found' }, 404, request);
    const isTo = r.recipient === me && !r.r_del;
    const isFrom = r.sender === me && !r.s_del;
    if (!isTo && !isFrom) return json({ ok: false, error: 'forbidden' }, 403, request);
    if (isTo && !Number(r.read_ts)) {
      try {
        await DB.prepare('UPDATE mail SET read_ts=? WHERE id=? AND read_ts=0').bind(Math.floor(Date.now() / 1000), id).run();
      } catch (e) {}
    }
    return json({
      ok: true,
      mail: {
        id: r.id, at: r.ts, from: r.sender, to: r.recipient,
        subject: r.subject || '(无主题)', body: r.body || '',
        read: Number(r.read_ts) > 0 || isFrom, kind: r.kind || 'user',
        box: isTo ? 'inbox' : 'sent',
      },
    }, 200, request);
  }

  if (sub === 'send' && request.method === 'POST') {
    const admin = await adminOK(request, env);
    if (!me && !admin) return json({ ok: false, error: 'login_required' }, 401, request);
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 200, request); }
    const to = String(b.to || '').trim();
    const subject = String(b.subject || '').trim();
    const body = String(b.body || '').trim();
    if (!to || to.length > MAX_TO) return json({ ok: false, error: 'bad_to' }, 200, request);
    if (!subject) return json({ ok: false, error: 'bad_subject', message: '主题不能为空' }, 200, request);
    if (subject.length > MAX_SUBJECT) return json({ ok: false, error: 'bad_subject', message: '主题不超过 ' + MAX_SUBJECT + ' 字' }, 200, request);
    if (!body) return json({ ok: false, error: 'bad_body', message: '正文不能为空' }, 200, request);
    if (body.length > MAX_BODY) return json({ ok: false, error: 'bad_body', message: '正文不超过 ' + MAX_BODY + ' 字' }, 200, request);

    const sender = admin && !me ? 'TST 官方' : me;
    if (!admin && to === me) return json({ ok: false, error: 'self', message: '不能给自己发邮件' }, 200, request);

    let exists = null;
    try {
      exists = await DB.prepare('SELECT nick FROM users WHERE nick=?').bind(to).first();
      if (!exists) {
        const s = await DB.prepare('SELECT nick FROM sessions WHERE nick=?').bind(to).first();
        exists = s;
      }
    } catch (e) {}
    if (!exists) return json({ ok: false, error: 'no_such_user', message: '收件人不存在：' + to }, 200, request);

    const nowS = Math.floor(Date.now() / 1000);
    if (!admin) {
      const q = await DB.prepare('SELECT COUNT(*) AS c FROM mail WHERE sender=? AND ts>?').bind(me, nowS - 3600).first();
      if (q && q.c >= PER_HOUR) return json({ ok: false, error: 'rate_limited', message: '一小时内最多发送 ' + PER_HOUR + ' 封' }, 200, request);
    }

    const ins = await DB.prepare('INSERT INTO mail (ts,sender,recipient,subject,body,read_ts,s_del,r_del,kind) VALUES (?,?,?,?,?,0,0,0,?)')
      .bind(nowS, sender, to, subject, body, admin ? 'system' : 'user').run();
    return json({ ok: true, id: (ins && ins.meta && ins.meta.last_row_id) || 0, from: sender, to: to }, 200, request);
  }

  if (sub === 'del' && request.method === 'POST') {
    if (!me) return json({ ok: false, error: 'login_required' }, 401, request);
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 200, request); }
    const id = parseInt(String(b.id || '0'), 10) || 0;
    const box = b.box === 'sent' ? 'sent' : 'inbox';
    if (!id) return json({ ok: false, error: 'bad_id' }, 200, request);
    const r = await DB.prepare('SELECT sender,recipient FROM mail WHERE id=?').bind(id).first();
    if (!r) return json({ ok: false, error: 'not_found' }, 404, request);
    if (box === 'inbox' && r.recipient !== me) return json({ ok: false, error: 'forbidden' }, 403, request);
    if (box === 'sent' && r.sender !== me) return json({ ok: false, error: 'forbidden' }, 403, request);
    await DB.prepare(box === 'sent' ? 'UPDATE mail SET s_del=1 WHERE id=?' : 'UPDATE mail SET r_del=1 WHERE id=?').bind(id).run();
    return json({ ok: true }, 200, request);
  }

  return json({ ok: false, error: 'unknown_path' }, 404, request);
}
