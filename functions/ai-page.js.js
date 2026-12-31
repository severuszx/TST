/* /ai-page.js 入口：只在客户端 WebView（注入 TSTNative）内放行，官网 Web 直接中断并交给 ai-lock.js 显示提示页 */
export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (ct.indexOf('javascript') < 0) return res;
  let src = '';
  try { src = await res.text(); } catch (e) { return res; }
  const out = 'if(!window.TSTNative){window.__TST_AI_BLOCKED=1;throw new Error("TST AI is client-only");}\n' + src;
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('content-type', 'application/javascript; charset=utf-8');
  headers.set('cache-control', 'public, max-age=60, s-maxage=300');
  return new Response(out, { status: res.status, statusText: res.statusText, headers: headers });
}
