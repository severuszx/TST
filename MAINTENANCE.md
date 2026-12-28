# 维护模式

开关当前为 **关闭**（`ON = false`），官网全部页面与接口正常响应。下述机制保持可用，下次停服只需把开关改回 `true` 并推送。

## 开关

- `functions/_maintenance.js`：`ON = true` 为停服，改为 `false` 即恢复。`SINCE` 为对外口径的暂停日期。
- 白名单 `ALLOW`：`/version.json`、`/dl/`、`/api/notice`。停服期间取包、版本核对与对外发信不受影响。
- 文档请求（`sec-fetch-dest: document` 或 `accept` 含 `text/html`）返回纯文字维护页；其余请求返回 JSON `{ok:false,error:"maintenance"}`，带 `x-tst-maint: 1` 与 `retry-after: 3600`。

## 入口

`functions/_middleware.js` 顶部三行：导入 `gate`、调用 `gate(request, pathname)`、命中即返回。中间件是唯一能覆盖 `/`、静态页、`/api/*` 全路由的拦截点。

## 路由表限制（实测）

`_routes.json` 的 `include: ["/*"]` 必须配一个非空的 `exclude`，否则 Pages 构建不通过、线上持续停在旧部署：

```json
{
  "version": 1,
  "include": ["/*"],
  "exclude": ["/__no_such_path__"]
}
```

排除项填不存在的路径，作用是满足校验，实际不放行任何真实路径。`/dl/*` 若写进 `exclude`，下载函数不参与路由，`/dl/...` 全部 404。

## 停运告知邮件

`POST /api/notice`，请求头 `x-tst-key`，请求体 `{kind:"notice"|"supplement", to:[{email,name}]}`，单次最多 100 封，逐封独立信包。发信走 Brevo，发件人 The Slow Tide。该接口在维护白名单内，停服期间仍可用。

## 恢复与停服

1. 停服：`ON = true` 推送，构建完成后页面与接口转入 503。
2. 恢复：`ON = false` 推送，页面与接口自动恢复；页面补丁（投票、busy 遮罩、AXI、分享、发版、登录）仍在 `_middleware.js` 内，无需重建。
3. 客户端同步：`SiteOff.ON` 改 false（恢复）或 true（停服）后重新打包递增版本，否则客户端与官网状态不一致。
