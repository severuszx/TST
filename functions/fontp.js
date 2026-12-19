/* 同源字体代理：/fontp?u=<字体 CDN 原始地址>。
   境内直连字体 CDN 不稳定时，由边缘节点代取，并把 CSS 内的字体文件地址改写回本路由。 */
const ALLOW_HOSTS = ['cdn.jsdelivr.net', 'fastly.jsdelivr.net'];

function bad(msg, code) {
  return new Response(msg, { status: code, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function onRequest(context) {
  const req = context.request;
  const raw = new URL(req.url).searchParams.get('u');
  if (!raw) return bad('missing u', 400);

  let target;
  try { target = new URL(raw); } catch (e) { return bad('bad u', 400); }
  if (target.protocol !== 'https:' || ALLOW_HOSTS.indexOf(target.hostname) < 0) return bad('host not allowed', 403);

  let upstream;
  try {
    upstream = await fetch(target.toString(), {
      headers: { 'accept': req.headers.get('accept') || '*/*', 'user-agent': 'TST-font-proxy' },
      cf: { cacheEverything: true, cacheTtl: 2592000 }
    });
  } catch (e) {
    return bad('upstream unreachable', 502);
  }
  if (!upstream.ok) return bad('upstream ' + upstream.status, upstream.status === 404 ? 404 : 502);

  const ctype = upstream.headers.get('content-type') || '';
  const headers = new Headers();
  headers.set('content-type', ctype || 'application/octet-stream');
  headers.set('cache-control', 'public, max-age=2592000');
  headers.set('access-control-allow-origin', '*');
  headers.set('x-tst-font', ALLOW_HOSTS.indexOf(target.hostname) === 0 ? 'jsdelivr' : 'fastly');

  if (!/css/i.test(ctype)) {
    return new Response(upstream.body, { status: 200, headers });
  }

  let css = await upstream.text();
  const base = target.toString();
  css = css.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, href) => {
    if (/^(data:|https?:|\/\/|#)/i.test(href)) return m;
    let abs;
    try { abs = new URL(href, base).toString(); } catch (e) { return m; }
    return 'url("/fontp?u=' + encodeURIComponent(abs) + '")';
  });
  headers.set('x-tst-font-rewrite', '1');
  return new Response(css, { status: 200, headers });
}
