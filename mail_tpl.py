#!/usr/bin/env python3
# 重写 functions/api/fb.js 的反馈结果邮件模板与 mailBody：
# 补充反馈编号、提交时间、处理状态，并加自动化发送说明。
import pathlib
import re

p = pathlib.Path('functions/api/fb.js')
s = p.read_text(encoding='utf-8')

HTML = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>反馈处理结果</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f6;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',Arial,sans-serif;color:#2b2f33;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f6;padding:28px 14px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;border:1px solid #e3e7ea;border-radius:8px;overflow:hidden;">

          <tr>
            <td style="padding:24px 28px 16px 28px;border-bottom:1px solid #edf0f2;">
              <div style="font-size:17px;font-weight:700;color:#244b4a;letter-spacing:0.5px;">
                The Slow Tide
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 28px 10px 28px;font-size:14px;line-height:1.8;color:#4a5157;">
              本次提交的反馈已处理完毕，结果如下。
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 18px 28px;font-size:12px;line-height:1.8;color:#7a838a;">
              编号 #{{feedback_id}} &nbsp;·&nbsp; 提交时间 {{created_at}}（北京时间） &nbsp;·&nbsp; 处理状态 {{status_text}}
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 18px 28px;">
              <div style="font-size:12px;color:#7a838a;margin-bottom:6px;">你的反馈</div>
              <div style="background:#f7f8f9;border-left:3px solid #8b9da1;border-radius:4px;padding:12px 14px;font-size:14px;line-height:1.8;color:#3a4247;white-space:pre-wrap;word-break:break-word;">{{feedback_content}}</div>
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 18px 28px;">
              <div style="font-size:12px;color:#7a838a;margin-bottom:6px;">处理结果</div>
              <div style="background:#f3f8f4;border-left:3px solid #6f9b7c;border-radius:4px;padding:12px 14px;font-size:14px;line-height:1.8;color:#3a4247;white-space:pre-wrap;word-break:break-word;">{{solution_content}}</div>
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 18px 28px;font-size:13px;line-height:1.8;color:#7a838a;">
              需要补充说明或追问，请在官网反馈页找到编号 #{{feedback_id}} 的反馈继续提交。
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 22px 28px;font-size:12px;line-height:1.8;color:#9aa3aa;">
              本邮件由系统自动发送，无需回复。
            </td>
          </tr>

          <tr>
            <td style="padding:14px 28px 20px 28px;border-top:1px solid #edf0f2;font-size:12px;line-height:1.8;color:#9aa3aa;">
              官网：theslowtide.pages.dev<br>
              反馈页：theslowtide.pages.dev/?p=feedback<br>
              QQ群：833470853
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

NEW_TPL = 'const FB_MAIL_TPL = `' + HTML + '`;'

BODY = """function fmtTime(sec) {
  const n = Number(sec || 0);
  if (!n) return '';
  const d = new Date((n + 8 * 3600) * 1000);
  const p = function (x) { return String(x).padStart(2, '0'); };
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
}

function mailBody(row) {
  const title = clip(row.title, 80);
  const body = clip(row.body, 600);
  const content = title ? ('标题：' + title + (body ? '\\n' + body : '')) : body;
  const solution = clip(row.reply, 300) || statusTextOf(row.status);
  return FB_MAIL_TPL
    .replace(/\\{\\{feedback_content\\}\\}/g, esc(content))
    .replace(/\\{\\{solution_content\\}\\}/g, esc(solution))
    .replace(/\\{\\{feedback_id\\}\\}/g, String(row.id || ''))
    .replace(/\\{\\{created_at\\}\\}/g, esc(fmtTime(row.created)) || '—')
    .replace(/\\{\\{status_text\\}\\}/g, esc(statusTextOf(row.status)));
}"""

s2, n1 = re.subn(r"const FB_MAIL_TPL = .*?\+ '</html>';", lambda m: NEW_TPL, s, flags=re.S)
assert n1 == 1, ('tpl', n1)
s3, n2 = re.subn(r"function mailBody\(row\) \{.*?\n\}", lambda m: BODY, s2, flags=re.S)
assert n2 == 1, ('body', n2)

leftover = re.findall(r'\{\{[a-z_]+\}\}', re.sub(r'\{\{(feedback_content|solution_content|feedback_id|created_at|status_text)\}\}', '', s3))
print('未替换占位符:', sorted(set(leftover)))
p.write_text(s3, encoding='utf-8')
print('fb.js 更新完成，%d → %d 字节' % (len(s), len(s3)))
