import { fixCopy } from './_copy_fix.js';

export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  try {
    const html = fixCopy(await res.text());
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
