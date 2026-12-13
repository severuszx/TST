const DATA = 'https://theslowtide.pages.dev/api/data?sdv=20261107';
const KEY = 'https://tst-cache.internal/feeds-v1';

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' },
  });
}

async function loadFeeds() {
  const r = await fetch(DATA, { headers: { 'user-agent': 'TST-site/1.0' }, cf: { cacheTtl: 120, cacheEverything: true } });
  const d = await r.json();
  const feeds = (d && d.feeds) || [];
  return feeds;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = String(url.searchParams.get('id') || '').trim();
  if (!id) return json({ ok: false, error: 'bad_id' }, 400);

  const cache = caches.default;
  const req = new Request(KEY);
  let feeds = null;
  const hit = await cache.match(req);
  if (hit) {
    try { feeds = (await hit.json()).feeds || null; } catch (e) { feeds = null; }
  }
  if (!feeds) {
    try {
      feeds = await loadFeeds();
    } catch (e) {
      return json({ ok: false, error: 'network' }, 502);
    }
    context.waitUntil(cache.put(req, new Response(JSON.stringify({ feeds: feeds, at: Date.now() }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'max-age=86400' },
    })));
  }

  const f = feeds.find(function (x) { return String(x.id) === id; });
  if (!f) return json({ ok: false, error: 'not_found' }, 404);

  return json({
    ok: true,
    feed: {
      id: f.id,
      title: f.title || '',
      content: f.content || '',
      date: f.date || '',
      image: f.image || '',
      pinned: !!f.pinned,
    },
  });
}