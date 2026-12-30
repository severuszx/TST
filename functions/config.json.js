// 远端配置不缓存：客户端每次启动与页面恢复时都要拿到最新内容
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const h = new Headers(res.headers);
  h.set('cache-control', 'no-store, max-age=0');
  h.set('content-type', 'application/json; charset=utf-8');
  h.set('access-control-allow-origin', '*');
  return new Response(res.body, { status: res.status, headers: h });
}
