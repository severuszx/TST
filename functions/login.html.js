// /login 与 /login.html 的 HTML 出口：仅统一 HTML 响应头，不再注入任何第三方验证脚本说明。
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  const h = new Headers(res.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(res.body, { status: res.status, headers: h });
}
