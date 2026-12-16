const UP = 'https://tst-server-site.pages.dev/api/data';
const DROP = /Java\s*版/;

export async function onRequestGet(context) {
  const src = new URL(context.request.url);
  const target = UP + (src.search || '');
  let res;
  try {
    res = await fetch(target, { headers: { 'user-agent': 'TST-site/1.0' }, cf: { cacheTtl: 60, cacheEverything: true } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'network' }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  if (!res.ok) {
    return new Response(JSON.stringify({ ok: false, error: 'upstream', status: res.status }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  let data;
  try {
    data = await res.json();
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'parse' }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  if (data && Array.isArray(data.announcements)) {
    data.announcements = data.announcements.filter(function (a) {
      const s = String(a.title || '') + ' ' + String(a.content || '');
      return !DROP.test(s);
    });
  }
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' },
  });
}
