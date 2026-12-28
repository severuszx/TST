/**
 * 在线服务维护开关。
 *
 * ON = true 时：官网全部页面与接口返回维护页（503），仅放行安装包目录与版本信息。
 * 恢复：把 ON 改为 false 后推送，_routes.json 与中间件逻辑无需改动。
 */
export const ON = true;
export const SINCE = '2026-12-28';

/** 维护期间仍然放行的路径：安装包与版本信息，用于取包与版本核对。 */
const ALLOW = ['/version.json', '/dl/'];

const HEAD = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1">'
  + '<meta name="robots" content="noindex">'
  + '<title>TST 在线服务已暂停</title>'
  + '<style>'
  + '*{box-sizing:border-box;margin:0;padding:0}'
  + 'html,body{height:100%}'
  + 'body{background:#F8FAF8;color:#182522;font:15px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;display:flex;align-items:flex-start;justify-content:center;padding:48px 20px 32px}'
  + '.wrap{width:100%;max-width:640px;animation:fade .42s cubic-bezier(.22,.7,.3,1) both}'
  + '@keyframes fade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'
  + '.chip{display:inline-flex;align-items:center;gap:7px;background:#F1F6F3;color:#69766F;font-size:12px;border-radius:999px;padding:5px 12px}'
  + '.dot{width:7px;height:7px;border-radius:50%;background:#2F7D63;animation:pulse 1.4s ease-in-out infinite}'
  + '@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}'
  + 'h1{font-size:27px;line-height:1.35;margin:18px 0 10px;letter-spacing:-.4px}'
  + '.lead{color:#69766F;font-size:14px}'
  + '.card{background:#fff;border:1px solid #E7ECE9;border-radius:14px;padding:16px 18px;margin:20px 0}'
  + '.row{padding:11px 0;border-bottom:1px solid #E7ECE9}'
  + '.row:last-child{border-bottom:0;padding-bottom:0}'
  + '.row:first-child{padding-top:0}'
  + '.k{color:#69766F;font-size:12px}'
  + '.v{font-size:14px;margin-top:3px}'
  + '.foot{color:#69766F;font-size:12px;text-align:center;margin-top:22px}'
  + '@media (prefers-reduced-motion: reduce){.wrap,.dot{animation:none}}'
  + '@media (max-width:480px){body{padding:32px 16px}h1{font-size:23px}}'
  + '</style></head><body><div class="wrap">'
  + '<div class="chip"><span class="dot"></span>维护模式</div>'
  + '<h1>TST 在线服务已暂停</h1>'
  + '<p class="lead">theslowtide.pages.dev 全站页面与客户端在线服务已于 ' + SINCE + ' 停止访问。恢复时间以官方公告为准，公告发布前本页持续生效。</p>'
  + '<div class="card">'
  + '<div class="row"><div class="k">暂停范围</div><div class="v">官网全部页面、账号登录、公告与帖子、积分商城、站内邮件、聊天室、投票、赛事与后台管理。</div></div>'
  + '<div class="row"><div class="k">保留访问</div><div class="v">安装包目录 /dl 与版本信息 /version.json，用于取包与版本核对。</div></div>'
  + '<div class="row"><div class="k">客户端表现</div><div class="v">启动即进入拦截页，主界面、内嵌官网页面与后台接口均不再响应，需重新开放后使用。</div></div>'
  + '</div>'
  + '<p class="foot">theslowtide.pages.dev · 维护模式 · ' + SINCE + '</p>'
  + '</div>'
  + '<script>(function(){try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});});}}catch(e){}'
  + 'try{if(window.caches&&caches.keys){caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k);});});}}catch(e){}'
  + 'try{document.addEventListener("click",function(e){var t=e.target;while(t&&t.tagName!=="A"){t=t.parentNode;}if(t){e.preventDefault();}},true);}catch(e){}'
  + '})();</script></body></html>';

function isAllowed(pathname) {
  for (let i = 0; i < ALLOW.length; i++) {
    if (pathname === ALLOW[i] || pathname.indexOf(ALLOW[i]) === 0) return true;
  }
  return false;
}

/**
 * 维护拦截：命中时返回响应，放行时返回 null。
 * 文档请求返回维护页（503），其余请求返回 JSON，避免前端脚本读到旧数据。
 */
export function gate(request, pathname) {
  if (!ON) return null;
  if (isAllowed(pathname)) return null;
  const h = new Headers();
  h.set('cache-control', 'no-store, max-age=0');
  h.set('retry-after', '3600');
  h.set('x-tst-maint', '1');
  h.set('clear-site-data', '"cache"');
  const dest = request.headers.get('sec-fetch-dest') || '';
  const accept = request.headers.get('accept') || '';
  const wantDoc = dest === 'document' || dest === 'iframe' || accept.indexOf('text/html') >= 0;
  if (wantDoc) {
    h.set('content-type', 'text/html; charset=utf-8');
    return new Response(request.method === 'HEAD' ? null : HEAD, { status: 503, statusText: 'Service Unavailable', headers: h });
  }
  h.set('content-type', 'application/json; charset=utf-8');
  h.set('access-control-allow-origin', '*');
  const body = JSON.stringify({ ok: false, error: 'maintenance', since: SINCE, message: '在线服务已暂停，恢复时间以官方公告为准。' });
  return new Response(request.method === 'HEAD' ? null : body, { status: 503, statusText: 'Service Unavailable', headers: h });
}
