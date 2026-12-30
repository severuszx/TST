The Slow Tide · 验证码与账号通知模板

这些 HTML 由 `functions/_mail.js` 渲染导出，与站内反馈、停运邮件同一版式。发送端为 `https://theslowtidefk.pages.dev/api`，代码不在本仓库，需在其邮件发送处替换。

## 文件

| 文件 | 场景 | 触发接口 | 主题 |
| --- | --- | --- | --- |
| `code_register.html` | 注册验证码 | `POST /api/send-code`，`{"type":"register"}` | 注册验证码 · The Slow Tide |
| `code_login.html` | 登录验证码 | `POST /api/send-code`，`{"type":"login"}` | 登录验证码 · The Slow Tide |
| `code_reset.html` | 重置密码验证码 | `POST /api/send-code`，`{"type":"reset"}` | 重置密码验证码 · The Slow Tide |
| `password_changed.html` | 密码已修改通知 | `POST /api/reset-password` 成功后 | 密码已修改 · The Slow Tide |
| `email_changed.html` | 登录邮箱已更换通知 | 改邮箱成功后 | 登录邮箱已更换 · The Slow Tide |
| `mailtest.html` | 邮件通道自检 | 手工自检 | 邮件通道自检 · The Slow Tide |
| `SUBJECTS.txt` | 主题清单 | — | — |

纯文本版本不单独存档：线上 `/api/mail-preview?k=<场景键>&text=1` 返回与 HTML 同时生成的那一份，复制即可。

## 替换位

| 占位 | 含义 | 示例 |
| --- | --- | --- |
| `{{code}}` | 6 位验证码 | `483920` |
| `{{email}}` | 本次操作的账号邮箱 | `player@example.com` |
| `{{time}}` | 北京时间 `YYYY-MM-DD HH:mm`（模板正文已带「（北京时间）」的，填时间本身） | `2026-12-30 20:15` |
| `{{old_email}}` | 变更前邮箱（仅邮箱更换模板） | `old@example.com` |
| `{{via}}` | 修改方式（仅密码已修改模板） | `邮箱验证码重置` |

替换时对邮箱等外部输入做 HTML 转义（`&` `<` `>` `"`），避免注入。

## 接入方式

1. 在 `send-code` 与 `reset-password` 的邮件拼装处，按 `type` 选对应 HTML 与主题，替换占位后作为 HTML 正文发送；同时附纯文本副本可降低被判为垃圾邮件的概率。
2. 密码修改成功后增发一封 `password_changed`，邮箱更换成功后增发一封 `email_changed`。两封不含验证码，只报时间与处置动作。
3. 发件人保持 `The Slow Tide <no-reply@theslowtide.pages.dev>`，与站内一致。
4. 模板更新时从 `functions/_mail.js` 重新导出（`render(kind, vars)`），不要手工改 HTML，避免两边版式再次分叉。
