const FK = 'https://theslowtidefk.pages.dev/api/posts/list';

function miss(status) {
  return new Response('', { status: status || 404, headers: { 'cache-control': 'public, max-age=60' } });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = Number(url.searchParams.get('id'));
  const kind = url.searchParams.get('k') === 'a' ? 'a' : 'p';
  if (!id) return miss(400);

  let list = [];
  try {
    const r = await fetch(FK + '?limit=100', {
      headers: { 'user-agent': 'TST-site/1.0' },
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    const d = await r.json();
    list = (d && d.posts) || [];
  } catch (e) {
    return miss(502);
  }

  const p = list.find(function (x) { return Number(x.id) === id; });
  if (!p) return miss(404);

  const data = kind === 'a' ? (p.author_avatar || '') : (p.image || '');
  if (!data) return miss(404);

  const m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(data);
  if (!m) {
    return new Response(null, { status: 302, headers: { location: data, 'cache-control': 'public, max-age=600' } });
  }

  const type = m[1] || 'image/jpeg';
  const bin = m[2] ? Uint8Array.from(atob(m[3]), function (c) { return c.charCodeAt(0); }) : new TextEncoder().encode(decodeURIComponent(m[3]));

  return new Response(bin, {
    headers: {
      'content-type': type,
      'cache-control': 'public, max-age=2592000, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
}