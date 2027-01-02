/**
 * 《鹈鹕风云》单文件 HTML 的同源入口。
 * 源文件存放于 CDN，函数代理后以 theslowtide.pages.dev/works/pelican 提供在线预览与下载。
 */
const SRC = 'https://aka.doubaocdn.com/s/xpf35cmkZR';
const CACHE_KEY = 'https://theslowtide.pages.dev/__cache/works-pelican-v1';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const download = url.searchParams.get('download') === '1';
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(CACHE_KEY, { method: 'GET' });

  if (cache && !download) {
    try {
      const hit = await cache.match(key);
      if (hit) return hit;
    } catch (e) {}
  }

  let up;
  try {
    up = await fetch(SRC, { headers: { accept: 'text/html' } });
  } catch (e) {
    return new Response('作品文件读取失败，请稍后重试。', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
    });
  }
  if (!up.ok) {
    return new Response('作品文件读取失败，请稍后重试。', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
    });
  }

  const body = await up.arrayBuffer();
  const headers = {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': download ? 'public, max-age=300' : 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "frame-ancestors 'self'"
  };
  if (download) {
    headers['content-disposition'] = 'attachment; filename="pelican-vice.html"';
  }
  const out = new Response(body, { status: 200, headers });
  if (cache && !download) {
    try {
      context.waitUntil(cache.put(key, out.clone()).catch(function () {}));
    } catch (e) {}
  }
  return out;
}
