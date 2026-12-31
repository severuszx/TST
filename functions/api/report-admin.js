/* 举报后台：列表（含截图 id）、截图读取、处理结论与邮件回复举报人 */
import { keyOf, senderOf } from '../_mail.js';

const STATUS = ['pending', 'reviewing', 'done', 'rejected'];

function cors(request) {
  const origin = (request && request.headers.get('Origin')) || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.indexOf(origin) >= 0 ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  };
}
function json(o, s, request) {
  return new Response(JSON.stringify(o), {
    status: s || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) }
  });
}
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function isAdmin(request, env) {
  const pw = request.headers.get('x-admin-pw') || '';
  if (pw && env.SITE_ADMIN_PWD && pw === env.SITE_ADMIN_PWD) return true;
  const tk = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return false;
  try {
    const r = await fetch('https://theslowtidefk.pages.dev/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk },
      body: JSON.stringify({ action: 'whoami' })
    });
    const d = await r.json();
    return !!(d && d.ok && Number(d.admin_level || 0) >= 1);
  } catch (e) { return false; }
}

function mailHtml(r, conclusion) {
  const row = function (k, v) {
    return '<p style="margin:0 0 4px;font-size:13px;color:#69766F;">' + esc(k) + '：<span style="color:#182522;">' + esc(v) + '</span></p>';
  };
  return '<div style="max-width:560px;margin:0 auto;padding:24px;font-family:system-ui,-apple-system,\'Microsoft YaHei\',sans-serif;color:#182522;line-height:1.8;">'
    + '<div style="font-size:16px;font-weight:600;margin:0 0 12px;">举报处理结果</div>'
    + row('编号', '#' + r.id)
    + row('举报对象', r.target || '—')
    + row('处理状态', r.statusLabel || '—')
    + row('提交时间', r.time || '—')
    + '<div style="margin:14px 0 4px;font-size:12px;color:#69766F;">你提交的说明</div>'
    + '<div style="padding:12px 14px;background:#F1F5F2;border-left:3px solid #182522;font-size:14px;white-space:pre-wrap;word-break:break-word;">' + esc(r.reason || '—') + '</div>'
    + '<div style="margin:14px 0 4px;font-size:12px;color:#69766F;">处理结论</div>'
    + '<div style="padding:12px 14px;background:#F1F5F2;border-left:3px solid #182522;font-size:14px;white-space:pre-wrap;word-break:break-word;">' + esc(conclusion) + '</div>'
    + '<p style="margin:18px 0 0;font-size:12px;color:#69766F;">本邮件由系统发出，无需回复。对结论有异议可在官网反馈页提交申诉。</p>'
    + '</div>';
}

async function sendResult(env, DB, to, name, r, conclusion) {
  const addr = String(to || '').trim();
  if (!addr || addr.indexOf('@') < 1) return { state: 'no_mail_addr' };
  const key = await keyOf(env, DB);
  if (!key) return { state: 'no_key' };
  const from = await senderOf(env, DB);
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: from, name: 'The Slow Tide' },
        to: [{ email: addr, name: name || undefined }],
        subject: '举报处理结果 · #' + r.id + ' · The Slow Tide',
        htmlContent: mailHtml(r, conclusion),
        textContent: '举报处理结果\n编号：# ' + r.id + '\n举报对象：' + (r.target || '—') + '\n处理状态：' + (r.statusLabel || '—') + '\n你提交的说明：' + (r.reason || '—') + '\n处理结论：' + conclusion + '\n\n本邮件由系统发出，无需回复。'
      })
    });
    if (!res.ok) {
      const t = await res.text().catch(function () { return ''; });
      return { state: 'fail', detail: String(t || ('HTTP ' + res.status)).slice(0, 160) };
    }
    return { state: 'sent' };
  } catch (e) {
    return { state: 'fail', detail: String((e && e.message) || e).slice(0, 160) };
  }
}

function statusLabel(s) {
  if (s === 'reviewing') return '处理中';
  if (s === 'done') return '已结案';
  if (s === 'rejected') return '不予受理';
  return '待处理';
}

export async function onRequest(context) {
  const request = context.request;
  const url = new URL(request.url);
  const env = context.env || {};
  const DB = env.TST_DB;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
  if (!(await isAdmin(request, env))) return json({ ok: false, error: 'forbidden' }, 403, request);
  if (!DB) return json({ ok: false, error: 'no_db' }, 200, request);

  if (request.method === 'GET' && url.searchParams.get('img')) {
    const id = Number(url.searchParams.get('img') || 0);
    if (!id) return new Response('', { status: 400 });
    try {
      const row = await DB.prepare('SELECT mime,data FROM report_imgs WHERE id=?').bind(id).first();
      if (!row) return new Response('', { status: 404 });
      const bin = Uint8Array.from(atob(row.data), function (c) { return c.charCodeAt(0); });
      return new Response(bin, {
        headers: {
          'content-type': row.mime || 'image/jpeg',
          'cache-control': 'private, max-age=300',
          'x-content-type-options': 'nosniff'
        }
      });
    } catch (e) { return new Response('', { status: 500 }); }
  }

  if (request.method === 'GET') {
    try {
      await DB.prepare('CREATE TABLE IF NOT EXISTS report_meta (report_id INTEGER PRIMARY KEY, by_name TEXT, by_email TEXT, status TEXT, reply TEXT, replied_ts INTEGER, mail_state TEXT, mail_ts INTEGER)').run();
    } catch (e) {}
    try {
      const rs = await DB.prepare('SELECT r.id,r.ts,r.by_name,r.target,r.reason,r.snapshot,m.by_email,m.status,m.reply,m.replied_ts,m.mail_state,m.mail_ts'
        + ' FROM reports r LEFT JOIN report_meta m ON m.report_id=r.id ORDER BY r.id DESC LIMIT 100').all();
      const imgs = await DB.prepare('SELECT id,report_id,mime FROM report_imgs ORDER BY id ASC').all();
      const map = {};
      const ilist = (imgs && imgs.results) || [];
      for (let i = 0; i < ilist.length; i++) {
        const k = ilist[i].report_id;
        if (!map[k]) map[k] = [];
        map[k].push({ id: ilist[i].id, mime: ilist[i].mime });
      }
      const list = ((rs && rs.results) || []).map(function (r) {
        return {
          id: r.id, ts: r.ts, by_name: r.by_name, target: r.target, reason: r.reason,
          snapshot: r.snapshot || '[]',
          by_email: r.by_email || '', status: r.status || 'pending', reply: r.reply || '',
          replied_ts: r.replied_ts || 0, mail_state: r.mail_state || '', mail_ts: r.mail_ts || 0,
          images: map[r.id] || []
        };
      });
      return json({ ok: true, reports: list }, 200, request);
    } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
  }

  if (request.method === 'POST') {
    let b = {};
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400, request); }
    const id = Number(b.id || 0);
    const status = String(b.status || 'pending');
    const reply = String(b.reply || '').trim().slice(0, 800);
    const wantMail = !!b.sendMail;
    if (!id) return json({ ok: false, error: 'bad_id' }, 200, request);
    if (STATUS.indexOf(status) < 0) return json({ ok: false, error: 'bad_status' }, 200, request);
    if ((status === 'done' || status === 'rejected') && reply.length < 4) return json({ ok: false, error: 'need_reply' }, 200, request);
    try {
      const row = await DB.prepare('SELECT id,ts,by_name,target,reason FROM reports WHERE id=?').bind(id).first();
      if (!row) return json({ ok: false, error: 'not_found' }, 200, request);
      const meta = await DB.prepare('SELECT by_email FROM report_meta WHERE report_id=?').bind(id).first();
      const email = String((meta && meta.by_email) || '');
      const now = Math.floor(Date.now() / 1000);
      await DB.prepare('INSERT OR REPLACE INTO report_meta (report_id,by_name,by_email,status,reply,replied_ts,mail_state,mail_ts) VALUES (?,?,?,?,?,?,?,?)')
        .bind(id, row.by_name || '', email, status, reply, now, (meta && meta.mail_state) || '', (meta && meta.mail_ts) || 0).run();
      let mail = 'skipped', detail = '';
      if (wantMail) {
        if (!email) mail = 'no_mail_addr';
        else {
          const p = function (x) { return x < 10 ? '0' + x : '' + x; };
          const d0 = new Date(Number(row.ts || now) * 1000);
          const rinfo = {
            id: id, target: row.target, reason: row.reason,
            time: d0.getFullYear() + '-' + p(d0.getMonth() + 1) + '-' + p(d0.getDate()) + ' ' + p(d0.getHours()) + ':' + p(d0.getMinutes()),
            statusLabel: statusLabel(status)
          };
          const r = await sendResult(env, DB, email, row.by_name || '', rinfo, reply || statusLabel(status));
          mail = r.state; detail = r.detail || '';
          await DB.prepare('UPDATE report_meta SET mail_state=?, mail_ts=? WHERE report_id=?').bind(mail, now, id).run();
        }
      }
      return json({ ok: true, id: id, status: statusLabel(status), mail: mail, detail: detail }, 200, request);
    } catch (e) { return json({ ok: false, error: 'db_error' }, 200, request); }
  }

  return json({ ok: false, error: 'method_not_allowed' }, 405, request);
}
