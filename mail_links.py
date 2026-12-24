#!/usr/bin/env python3
# 1) 反馈结果邮件模板加站内入口按钮与隐私政策链接
# 2) 站内深链支持任意页面键（?p=privacy 等）
# 3) 前端脚本版本号前移，避免旧缓存
import pathlib
import re

# ---------- 1) 反馈邮件模板 ----------
fb = pathlib.Path('functions/api/fb.js')
s = fb.read_text(encoding='utf-8')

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
            <td align="center" style="padding:6px 28px 20px 28px;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
                <tr>
                  <td align="center" bgcolor="#244b4a" style="border-radius:6px;">
                    <a href="https://theslowtide.pages.dev/?p=feedback" target="_blank" style="display:inline-block;padding:12px 26px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:6px;">打开官网反馈页</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 18px 28px;font-size:13px;line-height:1.8;color:#7a838a;">
              需要补充说明或追问，可在反馈页找到编号 #{{feedback_id}} 的反馈继续提交。
            </td>
          </tr>

          <tr>
            <td style="padding:0 28px 22px 28px;font-size:12px;line-height:1.8;color:#9aa3aa;">
              本邮件由系统自动发送，无需回复。邮箱地址仅用于账号验证与反馈通知，不用于营销推送；数据处理方式见<a href="https://theslowtide.pages.dev/?p=privacy" target="_blank" style="color:#6f9b7c;text-decoration:none;">《隐私政策》</a>。
            </td>
          </tr>

          <tr>
            <td style="padding:14px 28px 20px 28px;border-top:1px solid #edf0f2;font-size:12px;line-height:1.8;color:#9aa3aa;">
              <a href="https://theslowtide.pages.dev/" target="_blank" style="color:#7a838a;text-decoration:none;">官网</a>
              &nbsp;·&nbsp; <a href="https://theslowtide.pages.dev/?p=feedback" target="_blank" style="color:#7a838a;text-decoration:none;">反馈页</a>
              &nbsp;·&nbsp; <a href="https://theslowtide.pages.dev/?p=privacy" target="_blank" style="color:#7a838a;text-decoration:none;">隐私政策</a>
              <br>
              QQ群：833470853
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

s2, n1 = re.subn(r"const FB_MAIL_TPL = `.*?`;", lambda m: 'const FB_MAIL_TPL = `' + HTML + '`;', s, flags=re.S)
assert n1 == 1, ('fb tpl', n1)
fb.write_text(s2, encoding='utf-8')
print('fb.js 已更新')

# ---------- 2) 站内深链支持任意页 ----------
pg = pathlib.Path('feedback-page.js')
t = pg.read_text(encoding='utf-8')
OLD = """    if (h === 'feedback' || q === 'feedback') {
      if (typeof window.switchPage === 'function') window.switchPage('feedback');
    }"""
NEW = """    var key = q || (h === 'feedback' ? 'feedback' : '');
    if (key && typeof window.switchPage === 'function' && document.getElementById(key)) window.switchPage(key);"""
t2, n2 = re.subn(re.escape(OLD), NEW, t)
assert n2 == 1, ('deepLink', n2)
pg.write_text(t2, encoding='utf-8')
print('feedback-page.js 已更新')

# ---------- 3) 前端脚本版本号前移 ----------
idx = pathlib.Path('functions/index.js')
u = idx.read_text(encoding='utf-8')
u2, n3 = re.subn(r"const V = '\d{8}[a-z]?';", "const V = '20261224a';", u)
assert n3 == 1, ('V', n3)
idx.write_text(u2, encoding='utf-8')
print('functions/index.js 版本号已更新')
