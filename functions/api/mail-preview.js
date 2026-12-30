/**
 * 邮件模板预览与样例投递。
 *   GET  /api/mail-preview            场景索引
 *   GET  /api/mail-preview?k=<kind>   该场景的 HTML 原文（与真实发信同一渲染器）
 *   GET  /api/mail-preview?k=<kind>&text=1   纯文本版本
 *   POST /api/mail-preview            {k, to} 向指定地址投递一封样例，需 x-tst-key
 */
import { KINDS, render, send } from '../_mail.js';

const NOTICE_SAMPLE = {
  title: '关于 The Slow Tide 停止运营的提前告知',
  lead: '本函仅送达少数几位玩家，您为其中之一。现将 The Slow Tide 停止运营有关事项提前告知如下。',
  blocks: [
    { head: '一、现状', paras: ['示例段落：官方网站已停止访问，服务器本体仍在运行，将于 2027 年 1 月 19 日 24:00 停止。'] },
    { head: '二、时间安排', paras: ['1. 2027 年 1 月 5 日，租赁服到期，存档于到期 30 天后由平台清除。', '2. 2027 年 1 月 19 日 24:00，山头关闭。'] },
    { head: '三、存档事项', paras: ['示例段落：平台未提供将山头世界导出至本地的功能。'] },
    { head: '四、未结事项', paras: ['示例段落：停运前已付款但未登记到账的，请于 2027 年 1 月 26 日前提供凭据。'] },
    { head: '五、后续沟通', paras: ['示例段落：QQ 群 833470853 保留，为停止运营后唯一的官方渠道。'] },
  ],
  closing: ['示例段落：本函为样例，实际发出的函件正文以审定稿为准。', '特此告知。'],
};

const SAMPLE_VARS = {
  code_register: { code: '742913', email: 'player@example.com', time: '2026-12-30 20:15（北京时间）' },
  code_login: { code: '305178', email: 'player@example.com', time: '2026-12-30 20:15（北京时间）' },
  code_reset: { code: '483920', email: 'player@example.com', time: '2026-12-30 20:15（北京时间）' },
  password_changed: { email: 'player@example.com', time: '2026-12-30 20:16（北京时间）', via: '邮箱验证码重置' },
  email_changed: { from: 'old@example.com', to: 'player@example.com', time: '2026-12-30 20:20（北京时间）' },
  feedback_reply: {
    id: '1287', created: '2026-12-29 21:04', status: '已采纳', kind: '功能建议',
    content: '标题：希望下载页保留历史版本入口\n建议在下载页提供上一版本的入口，便于回退。',
    solution: '已采纳。下载页新增历史版本折叠区，保留最近三个版本，入口在「下载」页底部。',
  },
  mailtest: { via: 'brevo', time: '2026-12-30 20:22（北京时间）' },
  notice_shutdown: { tpl: NOTICE_SAMPLE, name: '示例玩家', date: '2026 年 12 月 28 日' },
  notice_supplement: { tpl: NOTICE_SAMPLE, name: '示例玩家', date: '2026 年 12 月 28 日', subject: '关于停运提前告知函的补充说明' },
};

function page(body) {
  return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1"><title>邮件模板预览</title></head>'
    + '<body style="margin:0;background:#F8FAF8;font:15px/1.8 -apple-system,BlinkMacSystemFont,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#182522;">'
    + '<div style="max-width:760px;margin:0 auto;padding:34px 20px 48px;">' + body + '</div></body></html>';
}

function indexHtml() {
  const rows = KINDS.map(function (m) {
    return '<tr>'
      + '<td style="padding:11px 10px;border-top:1px solid #E4EAE6;white-space:nowrap;">' + m.name + '</td>'
      + '<td style="padding:11px 10px;border-top:1px solid #E4EAE6;color:#69766F;">' + m.subject + '</td>'
      + '<td style="padding:11px 10px;border-top:1px solid #E4EAE6;white-space:nowrap;">'
      + '<a href="/api/mail-preview?k=' + m.k + '" style="color:#182522;">HTML</a>'
      + ' · <a href="/api/mail-preview?k=' + m.k + '&text=1" style="color:#182522;">纯文本</a>'
      + '</td></tr>';
  }).join('');
  return page(
    '<p style="margin:0 0 6px;font-size:13px;letter-spacing:1px;color:#69766F;">THE SLOW TIDE</p>'
    + '<h1 style="margin:0 0 10px;font-size:22px;">对外邮件模板</h1>'
    + '<p style="margin:0 0 22px;color:#69766F;">下表为全部发信场景，点 HTML 或纯文本可查看该场景的实际渲染结果。样例投递：POST 本地址，请求头带 x-tst-key，正文 {"k":"场景键","to":"邮箱"}。</p>'
    + '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">'
    + '<tr style="text-align:left;color:#69766F;font-size:13px;">'
    + '<th style="padding:0 10px 8px;">场景</th><th style="padding:0 10px 8px;">主题</th><th style="padding:0 10px 8px;">预览</th></tr>'
    + rows + '</table>'
  );
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const k = url.searchParams.get('k') || '';
  if (!k) return new Response(indexHtml(), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  const known = KINDS.some(function (m) { return m.k === k; });
  if (!known) return new Response(JSON.stringify({ ok: false, error: 'unknown_kind', kinds: KINDS.map(function (m) { return m.k; }) }),
    { status: 404, headers: { 'content-type': 'application/json; charset=utf-8' } });
  const mail = render(k, SAMPLE_VARS[k] || {});
  if (url.searchParams.get('text') === '1') {
    return new Response(mail.text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return new Response(mail.html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function onRequestPost(context) {
  const request = context.request;
  const env = context.env || {};
  const DB = env.DB || env.TST_DB || null;
  const key = String(env.TST_TOKEN || '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7');
  if (String(request.headers.get('x-tst-key') || '') !== key) {
    return new Response(JSON.stringify({ ok: false, error: 'forbidden' }), { status: 403, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  let body = {};
  try { body = await request.json(); } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'bad_json' }), { status: 400, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  const k = String(body.k || '');
  if (!KINDS.some(function (m) { return m.k === k; })) {
    return new Response(JSON.stringify({ ok: false, error: 'unknown_kind' }), { status: 400, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  const to = String(body.to || '').trim();
  const r = await send(env, DB, { kind: k, to: to, vars: SAMPLE_VARS[k] || {} });
  return new Response(JSON.stringify({ ok: r.state === 'sent', kind: k, to: to, state: r.state, via: r.via || '', detail: r.detail || '' }),
    { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
