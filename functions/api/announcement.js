const DATA = 'https://theslowtide.pages.dev/api/data?sdv=20261107';
const KEY = 'https://tst-cache.internal/anns-v1';

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' },
  });
}

async function loadAnns() {
  const r = await fetch(DATA, { headers: { 'user-agent': 'TST-site/1.0' }, cf: { cacheTtl: 120, cacheEverything: true } });
  const d = await r.json();
  return (d && d.announcements) || [];
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = String(url.searchParams.get('id') || '').trim();
  if (!id) return json({ ok: false, error: 'bad_id' }, 400);

  const cache = caches.default;
  const req = new Request(KEY);
  let list = null;
  const hit = await cache.match(req);
  if (hit) {
    try { list = (await hit.json()).announcements || null; } catch (e) { list = null; }
  }
  if (!list) {
    try {
      list = await loadAnns();
    } catch (e) {
      return json({ ok: false, error: 'network' }, 502);
    }
    context.waitUntil(cache.put(req, new Response(JSON.stringify({ announcements: list, at: Date.now() }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'max-age=86400' },
    })));
  }

  const a = list.find(function (x) { return String(x.id) === id; });
  if (!a) return json({ ok: false, error: 'not_found' }, 404);

  return json({
    ok: true,
    announcement: {
      id: a.id,
      title: String(a.title || '').replace(/^hist:/, ''),
      content: a.content || '',
      date: a.date || '',
      author: a.author || '',
    },
  });
}