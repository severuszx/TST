/**
 * 在线服务维护开关。
 *
 * ON = true 时：官网全部页面与接口返回维护页（503），仅放行安装包、版本信息与对外发信接口。
 * 恢复：把 ON 改为 false 后推送，_routes.json 与中间件逻辑无需改动。
 */
export const ON = false;
export const SINCE = '2026-12-28';

/** 维护期间仍然放行的路径：安装包与版本信息，用于取包与版本核对；停运告知接口用于对外发信。 */
const ALLOW = ['/version.json', '/dl/', '/api/notice'];

const HEAD = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1">'
  + '<meta name="robots" content="noindex">'
  + '<title>服务已暂停</title>'
  + '<style>'
  + 'body{margin:0;padding:40px 20px;background:#fff;color:#1d1d1f;'
  + 'font:15px/1.8 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}'
  + 'main{max-width:680px;margin:0 auto}'
  + 'h1{font-size:22px;font-weight:600;margin:0 0 16px}'
  + 'p{margin:0 0 10px}'
  + '.muted{color:#6b7280;font-size:13px}'
  + 'hr{border:0;border-top:1px solid #e5e7eb;margin:20px 0}'
  + '</style></head><body><main>'
  + '<h1>服务已暂停</h1>'
  + '<p>官网全部页面与客户端在线服务已于 ' + SINCE + ' 停止访问。</p>'
  + '<p>恢复时间以官方公告为准，公告发布前本页持续生效。</p>'
  + '<hr>'
  + '<p>安装包目录 /dl 与版本信息 /version.json 仍可访问。</p>'
  + '<p class="muted">theslowtide.pages.dev</p>'
  + '</main>'
  + '<script>(function(){try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});});}}catch(e){}'
  + 'try{if(window.caches&&caches.keys){caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k);});});}}catch(e){}'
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
  const dest = request.headers.get('sec-fetch-dest') || '';
  const accept = request.headers.get('accept') || '';
  const wantDoc = dest === 'document' || dest === 'iframe' || accept.indexOf('text/html') >= 0;
  if (wantDoc) {
    h.set('content-type', 'text/html; charset=utf-8');
    h.set('clear-site-data', '"cache"');
    return new Response(request.method === 'HEAD' ? null : HEAD, { status: 503, statusText: 'Service Unavailable', headers: h });
  }
  h.set('content-type', 'application/json; charset=utf-8');
  const body = JSON.stringify({ ok: false, error: 'maintenance', since: SINCE });
  return new Response(request.method === 'HEAD' ? null : body, { status: 503, statusText: 'Service Unavailable', headers: h });
}
