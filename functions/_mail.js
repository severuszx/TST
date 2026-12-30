/**
 * 统一邮件层：全站对外邮件只从这里出。
 *
 * 版式规范（与客户端同一套配色）：
 *   底色 #F8FAF8 · 正文墨色 #182522 · 副文 #69766F · 描边 #E4EAE6 · 引用底 #F1F4F2
 *   640 宽、15px/1.85、圆角 14、无按钮块、无渐变、无图标。
 *
 * 用法：
 *   import { render, send, KINDS } from '../_mail.js';
 *   const m = render('code_reset', { code: '483920', email: 'a@b.com' });
 *   await send(env, DB, { kind: 'code_reset', to: 'a@b.com', vars: { code: '483920' } });
 *
 * 场景登记见 KINDS；新增场景必须同时在 KINDS 与 render 内落地，预览接口按 KINDS 自动列出。
 */

export const SITE = 'https://theslowtide.pages.dev';
export const GROUP = '833470853';
export const BRAND = 'The Slow Tide';

const C = {
  bg: '#F8FAF8',
  ink: '#182522',
  sub: '#69766F',
  line: '#E4EAE6',
  quote: '#F1F4F2',
  code: '#F1F4F2',
};

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNow() {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  const p = function (x) { return String(x).padStart(2, '0'); };
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate())
    + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
}

/** 所有场景的登记表：主题、标题、用途说明，预览页与文档按此顺序展示 */
export const KINDS = [
  { k: 'code_register', name: '注册验证码', who: 'auth', subject: '注册验证码 · The Slow Tide' },
  { k: 'code_login', name: '登录验证码', who: 'auth', subject: '登录验证码 · The Slow Tide' },
  { k: 'code_reset', name: '重置密码验证码', who: 'auth', subject: '重置密码验证码 · The Slow Tide' },
  { k: 'password_changed', name: '密码已修改', who: 'auth', subject: '密码已修改 · The Slow Tide' },
  { k: 'email_changed', name: '登录邮箱已更换', who: 'auth', subject: '登录邮箱已更换 · The Slow Tide' },
  { k: 'feedback_reply', name: '反馈处理结果', who: 'site', subject: '反馈处理结果' },
  { k: 'mailtest', name: '邮件通道自检', who: 'site', subject: '邮件通道自检 · The Slow Tide' },
  { k: 'notice_shutdown', name: '停运提前告知', who: 'site', subject: '关于 The Slow Tide 停止运营的提前告知' },
  { k: 'notice_supplement', name: '提前告知补充说明', who: 'site', subject: '关于停运提前告知函的补充说明' },
];

/* ————— 文档骨架 ————— */

function shell(subject, blocks) {
  const body = blocks.map(function (b) {
    if (b.t === 'h') {
      return '<p style="margin:22px 0 8px;font-size:15px;font-weight:600;color:' + C.ink + ';">' + esc(b.text) + '</p>';
    }
    if (b.t === 'code') {
      return '<div style="margin:18px 0 10px;padding:18px 20px;background:' + C.code + ';border-radius:10px;">'
        + '<div style="font:600 26px/1.2 Menlo,Consolas,\'Courier New\',monospace;letter-spacing:6px;color:' + C.ink + ';">'
        + esc(b.value) + '</div>'
        + (b.note ? '<div style="margin-top:8px;font-size:13px;color:' + C.sub + ';">' + esc(b.note) + '</div>' : '')
        + '</div>';
    }
    if (b.t === 'quote') {
      return '<div style="margin:10px 0 14px;">'
        + (b.label ? '<div style="font-size:12px;color:' + C.sub + ';margin-bottom:6px;">' + esc(b.label) + '</div>' : '')
        + '<div style="padding:12px 14px;background:' + C.quote + ';border-left:3px solid ' + C.ink
        + ';font-size:14px;line-height:1.8;color:' + C.ink + ';white-space:pre-wrap;word-break:break-word;">'
        + esc(b.text) + '</div></div>';
    }
    if (b.t === 'kv') {
      return '<p style="margin:0 0 4px;font-size:13px;color:' + C.sub + ';">'
        + esc(b.label) + '：<span style="color:' + C.ink + ';">' + esc(b.value) + '</span></p>';
    }
    if (b.t === 'sign') {
      return '<div style="margin:24px 0 0;font-size:15px;color:' + C.ink + ';">'
        + b.lines.map(function (x) { return '<p style="margin:0 0 2px;">' + esc(x) + '</p>'; }).join('')
        + '</div>';
    }
    return '<p style="margin:0 0 10px;">' + esc(b.text) + '</p>';
  }).join('');

  return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>' + esc(subject) + '</title></head>'
    + '<body style="margin:0;padding:0;background:' + C.bg + ';">'
    + '<div style="padding:26px 12px;">'
    + '<div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid ' + C.line
    + ';border-radius:14px;padding:26px 24px 22px;'
    + 'font:15px/1.85 -apple-system,BlinkMacSystemFont,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:' + C.ink + ';">'
    + '<table width="100%" cellpadding="0" cellspacing="0"><tr>'
    + '<td style="font-size:13px;letter-spacing:1px;color:' + C.ink + ';">' + BRAND + '</td>'
    + '<td align="right" style="font-size:12px;color:' + C.sub + ';">官网邮件</td>'
    + '</tr></table>'
    + '<div style="margin:12px 0 20px;border-top:1px solid ' + C.line + ';"></div>'
    + body
    + '<div style="margin:22px 0 10px;border-top:1px solid ' + C.line + ';"></div>'
    + '<p style="margin:0;font-size:12px;line-height:1.9;color:' + C.sub + ';">'
    + '本邮件由系统发送，不需要回复。邮箱地址仅用于账号验证、反馈通知与运营公告，不做营销推送。'
    + '<br>官网 ' + SITE + ' · 反馈页 ' + SITE + '/?p=feedback · 隐私政策 ' + SITE + '/?p=privacy'
    + '<br>QQ 群 ' + GROUP
    + '</p>'
    + '</div></div></body></html>';
}

function plain(blocks) {
  const out = [];
  blocks.forEach(function (b) {
    if (b.t === 'h') { out.push(''); out.push(b.text); }
    else if (b.t === 'code') { out.push(''); out.push('    ' + b.value); if (b.note) out.push('    ' + b.note); out.push(''); }
    else if (b.t === 'quote') {
      if (b.label) out.push(b.label + '：');
      String(b.text).split('\n').forEach(function (ln) { out.push('> ' + ln); });
      out.push('');
    }
    else if (b.t === 'kv') out.push(b.label + '：' + b.value);
    else if (b.t === 'sign') { out.push(''); b.lines.forEach(function (x) { out.push(x); }); }
    else out.push(b.text);
  });
  out.push('');
  out.push('本邮件由系统发送，不需要回复。');
  out.push('官网 ' + SITE + ' · 反馈页 ' + SITE + '/?p=feedback · 隐私政策 ' + SITE + '/?p=privacy');
  out.push('QQ 群 ' + GROUP);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/* ————— 各场景正文 ————— */

const BUILD = {
  code_register: function (v) {
    return {
      blocks: [
        { t: 'p', text: '有人正在使用本邮箱注册 ' + BRAND + ' 账号。验证码如下，10 分钟内有效。' },
        { t: 'code', value: v.code, note: '10 分钟内有效，一次使用后作废' },
        { t: 'p', text: '验证完成后，该邮箱同时用于官网与官方客户端登录、找回密码与运营公告。' },
        { t: 'p', text: '若非本人操作，无需处理，本邮件可直接忽略。同一邮箱连续收到本邮件，请到 QQ 群告知管理组。' },
        { t: 'kv', label: '接收邮箱', value: v.email || '—' },
        { t: 'kv', label: '发出时间', value: v.time || fmtNow() + '（北京时间）' },
      ],
    };
  },
  code_login: function (v) {
    return {
      blocks: [
        { t: 'p', text: '有人正在使用邮箱验证码登录 ' + BRAND + '。验证码如下，10 分钟内有效。' },
        { t: 'code', value: v.code, note: '10 分钟内有效，一次使用后作废' },
        { t: 'kv', label: '登录邮箱', value: v.email || '—' },
        { t: 'kv', label: '发起时间', value: v.time || fmtNow() + '（北京时间）' },
        { t: 'p', text: '若非本人操作，请勿转发验证码，并在登录页用「忘记密码」重置密码，随后到 QQ 群告知管理组。' },
      ],
    };
  },
  code_reset: function (v) {
    return {
      blocks: [
        { t: 'p', text: '收到重置 ' + BRAND + ' 账号密码的请求。验证码如下，10 分钟内有效。' },
        { t: 'code', value: v.code, note: '10 分钟内有效，一次使用后作废' },
        { t: 'p', text: '重置完成后原密码立即失效，其他设备上的登录状态一并失效，需用新密码重新登录。' },
        { t: 'kv', label: '账号邮箱', value: v.email || '—' },
        { t: 'kv', label: '发起时间', value: v.time || fmtNow() + '（北京时间）' },
        { t: 'p', text: '若非本人操作，不要使用该验证码，也不要转发；请到 QQ 群联系管理组核查登录记录。' },
      ],
    };
  },
  password_changed: function (v) {
    return {
      blocks: [
        { t: 'p', text: BRAND + ' 账号的登录密码已于 ' + (v.time || fmtNow() + '（北京时间）') + ' 修改。' },
        { t: 'kv', label: '账号邮箱', value: v.email || '—' },
        { t: 'kv', label: '修改方式', value: v.via || '邮箱验证码重置' },
        { t: 'p', text: '修改后原密码与其他设备上的登录状态均已失效。若本次修改由本人操作，无需处理。' },
        { t: 'p', text: '若非本人操作：立即在登录页用「忘记密码」重置，并在 QQ 群 ' + GROUP + ' 告知管理组，管理组将核查该账号的登录记录。' },
      ],
    };
  },
  email_changed: function (v) {
    return {
      blocks: [
        { t: 'p', text: BRAND + ' 账号的登录邮箱已更换。此后验证码、找回密码与运营公告统一发送至新邮箱。' },
        { t: 'kv', label: '原邮箱', value: v.from || '—' },
        { t: 'kv', label: '新邮箱', value: v.to || '—' },
        { t: 'kv', label: '变更时间', value: v.time || fmtNow() + '（北京时间）' },
        { t: 'p', text: '若非本人操作，请用原邮箱在登录页重置密码，并到 QQ 群 ' + GROUP + ' 联系管理组恢复邮箱。' },
      ],
    };
  },
  feedback_reply: function (v) {
    const blocks = [
      { t: 'p', text: '本次提交的反馈已处理完毕，结果如下。' },
      { t: 'kv', label: '编号', value: '#' + (v.id || '—') },
      { t: 'kv', label: '提交时间', value: v.created || '—' },
      { t: 'kv', label: '处理状态', value: v.status || '—' },
      { t: 'kv', label: '反馈类型', value: v.kind || '—' },
      { t: 'quote', label: '你提交的内容', text: v.content || '—' },
      { t: 'quote', label: '处理结果', text: v.solution || '—' },
      { t: 'p', text: '需要补充说明或追问，在反馈页找到编号 #' + (v.id || '') + ' 继续提交即可。后续处理进度以反馈页显示为准。' },
    ];
    return { blocks: blocks };
  },
  mailtest: function (v) {
    return {
      blocks: [
        { t: 'p', text: '本邮件用于确认发信通道可用。收到即表示反馈结果通知、停运告知等邮件可以正常送达。' },
        { t: 'kv', label: '发件通道', value: v.via || 'brevo' },
        { t: 'kv', label: '发出时间', value: v.time || fmtNow() + '（北京时间）' },
        { t: 'p', text: '无需回复。若同一地址长时间收不到其他通知，检查垃圾邮件箱后再到 QQ 群反馈。' },
      ],
    };
  },
  notice_shutdown: function (v) {
    const tpl = v.tpl || {};
    const blocks = [];
    if (tpl.title) blocks.push({ t: 'h', text: tpl.title });
    blocks.push({ t: 'p', text: '尊敬的 ' + (v.name || '玩家') + '：' });
    if (tpl.lead) blocks.push({ t: 'p', text: tpl.lead });
    (tpl.blocks || []).forEach(function (b) {
      blocks.push({ t: 'h', text: b.head });
      (b.paras || []).forEach(function (p) { blocks.push({ t: 'p', text: p }); });
    });
    (tpl.closing || []).forEach(function (line) { blocks.push({ t: 'p', text: line }); });
    blocks.push({ t: 'sign', lines: [v.sign || 'The Slow Tide 管理组', v.date || '2026 年 12 月 28 日'] });
    return { blocks: blocks };
  },
  notice_supplement: function (v) {
    return BUILD.notice_shutdown(v);
  },
};

export function render(kind, vars) {
  const v = vars || {};
  const meta = KINDS.filter(function (x) { return x.k === kind; })[0] || KINDS[0];
  const build = BUILD[kind] || BUILD.mailtest;
  const built = build(v);
  const subject = String(v.subject || meta.subject).slice(0, 120);
  return {
    kind: kind,
    subject: subject,
    html: shell(subject, built.blocks),
    text: plain(built.blocks),
  };
}

/* ————— 发信 ————— */

async function confGet(DB, name) {
  if (!DB) return '';
  try {
    const r = await DB.prepare('SELECT v FROM fbconfig WHERE k=?').bind(name).first();
    return (r && r.v) || '';
  } catch (e) {
    return '';
  }
}

const SENDER_FALLBACK = 'franklinlyons8866@outlook.com';

export async function senderOf(env, DB) {
  const envFrom = String((env && env.MAIL_FROM_ADDR) || '').trim();
  if (envFrom) return envFrom;
  return (await confGet(DB, 'brevo_from')) || SENDER_FALLBACK;
}

export async function keyOf(env, DB) {
  const k = String((env && env.EMAIL_API_KEY) || '').trim();
  return k || await confGet(DB, 'brevo_key');
}

/**
 * 发送一封统一版式的邮件。
 * opts: { kind, to, name, vars, subject?, via? }
 * 返回 { state: 'sent'|'fail'|'no_key'|'no_mail_addr', via, detail }
 */
export async function send(env, DB, opts) {
  const to = String((opts && opts.to) || '').trim();
  if (!to || to.indexOf('@') < 1) return { state: 'no_mail_addr' };
  const mail = render(opts.kind, Object.assign({}, opts.vars || {}, { name: opts.name, subject: opts.subject }));
  const key = await keyOf(env, DB);
  if (!key) return { state: 'no_key' };
  const from = await senderOf(env, DB);
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: from, name: BRAND },
        to: [{ email: to, name: opts.name || undefined }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text,
      }),
    });
    if (!r.ok) {
      const t = await r.text().catch(function () { return ''; });
      return { state: 'fail', via: 'brevo', detail: 'brevo ' + (String(t || '').slice(0, 160) || ('HTTP ' + r.status)) };
    }
    return { state: 'sent', via: 'brevo' };
  } catch (e) {
    return { state: 'fail', via: 'brevo', detail: 'brevo ' + String((e && e.message) || e).slice(0, 160) };
  }
}
