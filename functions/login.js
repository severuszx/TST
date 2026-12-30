import { patchLoginHtml } from './_challenge_page.js';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  const html = patchLoginHtml(await res.text());
  const h = new Headers(res.headers);
  h.delete('content-length');
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(html, { status: res.status, headers: h });
}
