// 版本清单不缓存：客户端检查更新必须拿到最新版本号
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const h = new Headers(res.headers);
  h.set('cache-control', 'no-store, max-age=0');
  h.set('content-type', 'application/json; charset=utf-8');
  return new Response(res.body, { status: res.status, headers: h });
}
