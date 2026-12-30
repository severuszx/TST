# 官网对外邮件：场景穷举与统一版式

全站对外邮件只经 `functions/_mail.js` 一处渲染。版式、落款、联系行、纯文本副本由此统一，各场景只提供正文块。

## 一、版式基线

| 项 | 取值 |
| --- | --- |
| 外层底色 | `#F8FAF8` |
| 卡片 | 白底、`max-width:640px`、`border:1px solid #E4EAE6`、`border-radius:14px`、`padding:26px 24px 22px` |
| 字体 | `-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei'`，15px / 1.85 |
| 正文色 / 副文色 | `#182522` / `#69766F` |
| 抬眉 | 左 `The Slow Tide`，右 `官网邮件`，下方 1px 分割线 |
| 验证码 | `#F1F4F2` 底、10px 圆角、26px 等宽字、字距 6px，下附有效期 |
| 引用块 | `#F1F4F2` 底 + 左侧 3px 深墨竖线，用于「你提交的内容」「处理结果」 |
| 结尾 | 1px 分割线 + 一行说明 + 官网 / 反馈页 / 隐私政策 / QQ 群 |
| 禁止项 | 按钮块、渐变、图标、营销话术、感叹号 |

每封邮件同时产出 HTML 与纯文本两个版本，纯文本用 `>` 标记引用块。

## 二、场景穷举

状态口径：**站内已接入**＝本仓库代码已改并随本站发布生效；**外部待替换**＝发送端在 `theslowtidefk.pages.dev`，本仓库无法直接改，模板已备可粘贴。

| # | 场景 | 触发点 | 改造前 | 统一后模板 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 1 | 注册验证码 | 登录页注册，`POST /api/send-code` `type=register` | 由 fk 后端自行拼的验证码邮件，与站内风格无关 | `code_register` | 外部待替换 |
| 2 | 登录验证码 | 登录页验证码登录，`type=login` | 同上 | `code_login` | 外部待替换 |
| 3 | 重置密码验证码 | 忘记密码，`type=reset` | 同上，只有一条裸验证码，无安全提示 | `code_reset` | 外部待替换 |
| 4 | 密码已修改 | `POST /api/reset-password` 成功后 | 无任何通知邮件 | `password_changed` | 外部待接入 |
| 5 | 登录邮箱已更换 | 个人中心改邮箱 | 无通知邮件 | `email_changed` | 外部待接入 |
| 6 | 反馈处理结果 | 后台处理反馈，`functions/api/fb.js` → Brevo | 卡片式营销邮件：`#f4f5f6` 底、540px、深色标题栏、灰底竖线条目、「打开官网反馈页」按钮、三链接页脚 | `feedback_reply` | 站内已接入 |
| 7 | 邮件通道自检 | 后台 `op=mailtest` | 借用反馈模板，主题为「反馈处理结果：邮件通道自检（已处理完成）」 | `mailtest` | 站内已接入 |
| 8 | 停运提前告知 | `POST /api/notice` `kind=notice` | 白底 640 纯文字函件（版式与反馈邮件两套） | `notice_shutdown` | 站内已接入 |
| 9 | 提前告知补充说明 | `POST /api/notice` `kind=supplement` | 同上 | `notice_supplement` | 站内已接入 |
| 10 | 站内新邮件外部提醒 | `POST /api/mail/send` | 无 | — | 未启用 |
| 11 | 反馈已收到回执 | 玩家提交反馈 | 无 | — | 未启用 |

第 10、11 项需要先定限频与退订口径，本次未接入，避免玩家被动收信。

## 三、同类邮件的差异清单

差异只允许出现在正文块，以下为各场景必须携带的信息：

| 模板 | 主题 | 必含信息 | 不含 |
| --- | --- | --- | --- |
| `code_register` | `注册验证码 · The Slow Tide` | 验证码、10 分钟有效期、接收邮箱、发出时间、非本人操作处置 | 登录地点、设备信息 |
| `code_login` | `登录验证码 · The Slow Tide` | 验证码、10 分钟有效期、登录邮箱、发起时间、泄露处置 | 注册引导 |
| `code_reset` | `重置密码验证码 · The Slow Tide` | 验证码、10 分钟有效期、账号邮箱、发起时间、重置后原密码与其他设备失效的说明 | 新密码要求 |
| `password_changed` | `密码已修改 · The Slow Tide` | 修改时间、账号邮箱、修改方式、其他设备已失效、非本人操作的两步处置 | 任何验证码 |
| `email_changed` | `登录邮箱已更换 · The Slow Tide` | 原邮箱、新邮箱、变更时间、此后收信地址 | 任何验证码 |
| `feedback_reply` | `反馈处理结果：<标题>（<状态>）` | 编号、提交时间、处理状态、反馈类型、提交内容引用、处理结果引用、追问入口 | 营销语、按钮 |
| `mailtest` | `邮件通道自检 · The Slow Tide` | 通道名、发出时间、收到代表什么 | 反馈编号等无关字段 |
| `notice_shutdown` | `关于 The Slow Tide 停止运营的提前告知` | 五节正文（现状 / 时间安排 / 存档事项 / 未结事项 / 后续沟通）、落款、日期 | — |
| `notice_supplement` | `关于停运提前告知函的补充说明` | 五节正文（性质 / 范围 / 存档补充 / 时间复核 / 效力）、落款、日期 | — |

停运两函的正文逐字沿用已审定稿，本次只换版式。

## 四、代码位置

| 文件 | 作用 |
| --- | --- |
| `functions/_mail.js` | 版式骨架、`KINDS` 场景登记、`render()`、`send()` |
| `functions/api/fb.js` | 反馈处理结果与自检，改用 `render('feedback_reply' / 'mailtest')` |
| `functions/api/notice.js` | 停运两函，改用 `render('notice_shutdown' / 'notice_supplement')`，正文对象保留 |
| `functions/api/mail-preview.js` | 预览与样例投递接口 |
| `mail-templates/` | 验证码与账号通知的独立 HTML / 纯文本，供 fk 后端粘贴 |

## 五、预览与自检

```
GET  /api/mail-preview                 场景索引
GET  /api/mail-preview?k=code_reset    单场景 HTML（与真实发信同一渲染器）
GET  /api/mail-preview?k=code_reset&text=1   纯文本
POST /api/mail-preview                 投递样例，请求头 x-tst-key，正文 {"k":"code_reset","to":"you@example.com"}
```

样例投递走与生产同一 `send()`，返回 `state=no_key` 表示未配置发信密钥，`state=fail` 附带上游错误。

## 六、接入外部验证码后端

`mail-templates/` 内文件中的 `{{code}}` `{{email}}` `{{time}}` `{{old_email}}` `{{via}}` 为替换位，替换后直接作为邮件 `html`。主题见 `mail-templates/SUBJECTS.txt`。详见 `mail-templates/README.md`。
