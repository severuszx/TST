export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  try {
    const html = await res.text();
    if (html.indexOf('/search-live.js') >= 0) return new Response(html, res);
    const i = html.lastIndexOf('</body>');
    const out = i < 0 ? html : html.slice(0, i) + '<script src="/search-live.js?v=20261219a"></script>\n' + html.slice(i);
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(out, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
