const FK = 'https://theslowtidefk.pages.dev/api/posts/list';
const KEY = 'https://tst-cache.internal/posts-v1';
const MAX_AGE = 120000;

function slim(p) {
  const id = p.id;
  return {
    id: id,
    name: p.name || '',
    content: p.content || '',
    tags: p.tags || '',
    pinned: !!p.pinned,
    official: !!p.official,
    likes: p.likes || 0,
    comments: p.comments || 0,
    created_at: p.created_at || '',
    liked: !!p.liked,
    author_nickname: p.author_nickname || '',
    image: p.image ? '/api/post-img?id=' + id + '&k=p' : '',
    author_avatar: p.author_avatar ? '/api/post-img?id=' + id + '&k=a' : '',
  };
}

async function fetchSlim() {
  const r = await fetch(FK + '?sort=new&limit=100', { headers: { 'user-agent': 'TST-site/1.0' } });
  const d = await r.json();
  const list = (d && d.posts) || [];
  const payload = { ok: true, posts: list.map(slim) };
  return new Response(JSON.stringify(payload), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestGet(context) {
  const cache = caches.default;
  const req = new Request(KEY);
  const hit = await cache.match(req);

  if (hit) {
    const body = await hit.text();
    let at = 0;
    try { at = Number(JSON.parse(body).at) || 0; } catch (e) { }
    const fresh = Date.now() - at < MAX_AGE;
    if (!fresh) {
      context.waitUntil(
        fetchSlim().then(function (res) {
          return res.json().then(function (j) {
            j.at = Date.now();
            return cache.put(req, new Response(JSON.stringify(j), {
              headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'max-age=86400' },
            }));
          });
        }).catch(function () { })
      );
    }
    return new Response(body, {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=15' },
    });
  }

  try {
    const res = await fetchSlim();
    const j = await res.json();
    j.at = Date.now();
    const text = JSON.stringify(j);
    await cache.put(req, new Response(text, {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'max-age=86400' },
    }));
    return new Response(text, {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=15' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'network' }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
}