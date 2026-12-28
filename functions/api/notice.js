/**
 * 停运相关邮件发送。
 * POST /api/notice
 *   { "kind": "notice" | "supplement", "to": "a@b.com" | [{ "email": "a@b.com", "name": "称呼" }] }
 * 鉴权沿用站内既有密钥：x-tst-key = env.TST_TOKEN || 公共后备值。
 * 发信走 Brevo：env.EMAIL_API_KEY → fbconfig.brevo_key；发件人 env.MAIL_FROM_ADDR → fbconfig.brevo_from → franklinlyons8866@outlook.com。
 */
const KEY_FALLBACK = '0e18fe94d4f9259cb0eb3f59c44f6984a8a280ad399b1fb7';
const SENDER_FALLBACK = 'franklinlyons8866@outlook.com';

const NOTICE = {
  subject: '关于 The Slow Tide 停止运营的提前告知',
  title: '关于 The Slow Tide 停止运营的提前告知',
  lead: '本函仅送达少数几位玩家，您为其中之一。现将 The Slow Tide 停止运营有关事项提前告知如下。',
  blocks: [
    { head: '一、现状', paras: ['官方网站 theslowtide.pages.dev 已于 2026 年 12 月 28 日停止访问，页面不再响应，此系停止运营流程的一部分，非站点故障。服务器本体仍在运行，将于 2027 年 1 月 19 日 24:00 停止，网易基岩版与 Java 版同日关闭。'] },
    { head: '二、时间安排', paras: [
      '1. 2027 年 1 月 5 日，租赁服 #39739017 到期，存档于到期 30 天后由平台彻底清除。该服内如有您的建筑或物品，请于此日期前完成截图。',
      '2. 2027 年 1 月 19 日 24:00，山头「TST生存服」关闭。',
      '3. 2027 年 1 月 20 日，山头「亡者世界」关闭。',
      '4. Java 版面板到期后不再续费，服务器关闭。'
    ] },
    { head: '三、存档事项', paras: [
      '1. 平台未提供将山头世界导出至本地的功能，仅支持将本地存档导入至山头。此限制由平台设定，管理组无权变更。需留念的内容，请于关闭前完成截图或录制。',
      '2. 世界关闭后进入锁定状态，保留一年，至 2028 年 1 月 19 日与 2028 年 1 月 20 日。保留期内可通过恢复订阅重新进入，世界维持原状。',
      '3. 超过一年未续订，山头码由平台回收，续订时发放新的山头码，原世界不再恢复。'
    ] },
    { head: '四、未结事项', paras: [
      '1. 停运前已付款但未登记到账的，请于 2027 年 1 月 26 日前提供金额、游戏 ID 与付款截图，管理组核对后处理，逾期不再受理。',
      '2. 尚未发放的称号与纪念品不再发放。',
      '3. 需删除官网账号数据（邮箱、反馈记录、赞助记录）的，可回函说明，管理组按 12 个月保留期口径处理。'
    ] },
    { head: '五、后续沟通', paras: ['QQ 群 833470853 保留，不解散，为停止运营后唯一的官方渠道。玩家公约、服务器 Wiki、经济体系说明将上传至群文件，长期保留。答疑期至 2027 年 2 月 19 日。'] }
  ],
  closing: [
    '服务器存续 203 天，累计逾 500 位玩家加入。您的在线时长位列全服前列，管理组对此予以记录，并就您在此期间的支持致以谢意。',
    '特此告知。'
  ]
};

const SUPPLEMENT = {
  subject: '关于停运提前告知函的补充说明',
  title: '关于停运提前告知函的补充说明',
  lead: '2026 年 12 月 28 日发出的《关于 The Slow Tide 停止运营的提前告知》已送达，现就该函内容作补充说明。',
  blocks: [
    { head: '一、该函的性质', paras: ['该函为提前告知，不构成最终决定。是否停运、停运时间与后续处置，以管理组此后发布的正式公告为准。若计划调整、延期或取消，管理组将在 QQ 群 833470853 通知，不再单独发函。'] },
    { head: '二、告知范围', paras: ['该函仅送达少数几位玩家，范围为在线时长与参与度居前的成员。此安排不代表其他玩家适用不同处置：所属的停运时间、存档保留期限与未结事项处理，对全体玩家一致。全体玩家将通过群公告同时获知同一内容。'] },
    { head: '三、存档方面需补充的提示', paras: [
      '该函已说明山头世界无法导出至本地，现补充可自行完成的操作。关闭前建议留存以下内容：',
      '1. 基地与主城的外观全景，含周边地形。',
      '2. 箱内物品清单，逐箱截图，避免遗漏。',
      '3. 领地边界与坐标，记录领地编号与范围。',
      '4. 与他人的合影，含在线玩家列表截图。',
      '录制方面，一段三至五分钟的行走视频即可覆盖截图不便记录的部分，无须长时录制。'
    ] },
    { head: '四、时间节点复核', paras: [
      '1. 2027 年 1 月 5 日：租赁服 #39739017 到期，须在此日期前完成截图。',
      '2. 2027 年 1 月 19 日 24:00：山头「TST生存服」关闭，同日为留念内容留存截止日。',
      '3. 2027 年 1 月 20 日：山头「亡者世界」关闭。',
      '4. 2027 年 1 月 26 日：已付款未登记到账的核对截止日。',
      '5. 2027 年 2 月 19 日：答疑期截止日。'
    ] },
    { head: '五、效力说明', paras: ['本函为对前述函件的补充，不替代该函。两者内容如有出入，以本函为准。'] }
  ],
  closing: ['特此说明。']
};

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function confGet(DB, name) {
  return DB.prepare('SELECT v FROM fbconfig WHERE k=?').bind(name).first()
    .then(function (r) { return (r && r.v) || ''; })
    .catch(function () { return ''; });
}

function buildText(tpl, name) {
  const out = ['尊敬的 ' + name + '：', '', tpl.lead, ''];
  tpl.blocks.forEach(function (b) {
    out.push(b.head);
    out.push('');
    b.paras.forEach(function (line) { out.push(line); out.push(''); });
  });
  tpl.closing.forEach(function (line) { out.push(line); out.push(''); });
  out.push('The Slow Tide 管理组');
  out.push('2026 年 12 月 28 日');
  out.push('');
  out.push('联系方式：QQ 群 833470853');
  return out.join('\n');
}

function buildHtml(tpl, name) {
  let h = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1"></head>'
    + '<body style="margin:0;padding:0;background:#ffffff;">'
    + '<div style="max-width:640px;margin:0 auto;padding:32px 22px 28px;'
    + 'font:15px/1.85 -apple-system,BlinkMacSystemFont,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#1d1d1f;">';
  h += '<p style="margin:0 0 18px;font-size:16px;color:#6b7280;">' + esc(tpl.title) + '</p>';
  h += '<p style="margin:0 0 6px;">尊敬的 ' + esc(name) + '：</p>';
  h += '<p style="margin:0 0 20px;">' + esc(tpl.lead) + '</p>';
  tpl.blocks.forEach(function (b) {
    h += '<p style="margin:22px 0 8px;font-weight:600;">' + esc(b.head) + '</p>';
    b.paras.forEach(function (line) {
      h += '<p style="margin:0 0 8px;">' + esc(line) + '</p>';
    });
  });
  tpl.closing.forEach(function (line) {
    h += '<p style="margin:20px 0 0;">' + esc(line) + '</p>';
  });
  h += '<p style="margin:20px 0 2px;">The Slow Tide 管理组</p>';
  h += '<p style="margin:0 0 22px;color:#6b7280;">2026 年 12 月 28 日</p>';
  h += '<p style="margin:0;padding-top:14px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:13px;">联系方式：QQ 群 833470853</p>';
  h += '</div></body></html>';
  return h;
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function normList(body) {
  const raw = body && body.to;
  const list = [];
  if (typeof raw === 'string') {
    list.push({ email: raw.trim(), name: (body.name || raw.trim()).trim() });
  } else if (Array.isArray(raw)) {
    raw.forEach(function (x) {
      if (typeof x === 'string') list.push({ email: x.trim(), name: x.trim() });
      else if (x && x.email) list.push({ email: String(x.email).trim(), name: String(x.name || x.email).trim() });
    });
  }
  return list.filter(function (x) { return x.email && x.email.indexOf('@') > 0; }).slice(0, 100);
}

export async function onRequestPost(context) {
  const request = context.request;
  const env = context.env || {};
  const DB = env.DB || env.TST_DB || null;
  const key = String((env && env.TST_TOKEN) || KEY_FALLBACK);
  if (String(request.headers.get('x-tst-key') || '') !== key) return json({ ok: false, error: 'forbidden' }, 403);

  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  const kind = String((body && body.kind) || 'notice');
  const tpl = kind === 'supplement' ? SUPPLEMENT : NOTICE;
  const list = normList(body);
  if (!list.length) return json({ ok: false, error: 'no_recipient' }, 400);

  const apiKey = String(env.EMAIL_API_KEY || '').trim() || (DB ? await confGet(DB, 'brevo_key') : '');
  if (!apiKey) return json({ ok: false, error: 'no_mail_key', hint: 'EMAIL_API_KEY 与 fbconfig.brevo_key 均未配置' }, 500);
  const fromAddr = String(env.MAIL_FROM_ADDR || '').trim() || (DB ? await confGet(DB, 'brevo_from') : '') || SENDER_FALLBACK;
  const subject = String((body && body.subject) || tpl.subject).slice(0, 120);

  const results = [];
  for (const item of list) {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: { email: fromAddr, name: 'The Slow Tide' },
          to: [{ email: item.email }],
          subject: subject,
          htmlContent: buildHtml(tpl, item.name),
          textContent: buildText(tpl, item.name)
        })
      });
      const t = await r.text().catch(function () { return ''; });
      results.push({ email: item.email, ok: r.ok, status: r.status, detail: r.ok ? '' : String(t || '').slice(0, 200) });
    } catch (e) {
      results.push({ email: item.email, ok: false, status: 0, detail: String((e && e.message) || e).slice(0, 200) });
    }
  }

  const sent = results.filter(function (x) { return x.ok; }).length;
  return json({ ok: sent === results.length, kind: kind, subject: subject, sent: sent, total: results.length, from: fromAddr, results: results });
}

export async function onRequestGet() {
  return json({ ok: false, error: 'use_post' }, 405);
}
