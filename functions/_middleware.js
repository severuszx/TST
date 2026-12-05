const HTML_PATHS = new Set(['/', '/index.html']);
let CACHE = { key: '', html: '' };

export async function onRequest(context) {
  const { request, next } = context;
  let pathname = '/';
  try { pathname = new URL(request.url).pathname; } catch (e) {}
  if (!HTML_PATHS.has(pathname)) return next();

  const res = await next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;

  const tag = res.headers.get('etag') || '';
  if (tag && CACHE.key === tag && CACHE.html) {
    const hc = new Headers(res.headers);
    hc.delete('content-length');
    hc.set('cache-control', 'no-store');
    return new Response(CACHE.html, { status: res.status, statusText: res.statusText, headers: hc });
  }

  try {
    let html = await res.text();
    if (html.indexOf('/vote-widget.js') < 0) {
      html = html.replace('</head>', '<script>window.TST_VOTE_API="/vote-api";</script>\n<script src="/vote-widget.js" defer></script>\n</head>');
    }
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'no-store');
    if (tag) CACHE = { key: tag, html: html };
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
