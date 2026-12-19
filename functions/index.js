import { fixCopy } from './_copy_fix.js';

const LIVE_TAG = '/vote-live.js?v=20261219b';

function injectLive(html) {
  if (html.indexOf('/vote-live.js') >= 0) return html;
  const i = html.lastIndexOf('</body>');
  if (i < 0) return html;
  return html.slice(0, i) + '<script src="' + LIVE_TAG + '"></script>\n' + html.slice(i);
}

export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  try {
    const html = injectLive(fixCopy(await res.text()));
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
