const MAP = {
  'theslowtide-2.0.11.apk': 'https://aka.doubaocdn.com/s/xJpxjz7jhM',
  'theslowtide-2.0.10.apk': 'https://aka.doubaocdn.com/s/4pdzuw8MPB',
  'theslowtide-2.0.9.apk': 'https://aka.doubaocdn.com/s/bsUM2FhBNw',
  'theslowtide-2.0.8.apk': 'https://aka.doubaocdn.com/s/RYoVJnU393',
  'theslowtide-2.0.7.apk': 'https://aka.doubaocdn.com/s/NhJOdQoioN',
  'theslowtide-2.0.6.apk': 'https://aka.doubaocdn.com/s/fThSBfFFJf',
  'theslowtide-2.0.5.apk': 'https://aka.doubaocdn.com/s/Z67aotZVjy',
  'theslowtide-2.0.4.apk': 'https://aka.doubaocdn.com/s/4pKnHYAWyP',
  'theslowtide-2.0.3.apk': 'https://aka.doubaocdn.com/s/hP7YOLm5OZ',
  'theslowtide.apk': 'https://aka.doubaocdn.com/s/xJpxjz7jhM',
  'latest.apk': 'https://aka.doubaocdn.com/s/xJpxjz7jhM',
};

function keyOf(params) {
  const raw = (params && params.file) || '';
  return String(Array.isArray(raw) ? raw.join('/') : raw).toLowerCase().replace(/^\/+/, '');
}

function baseHeaders(key) {
  const h = new Headers();
  h.set('content-type', 'application/vnd.android.package-archive');
  h.set('content-disposition', 'attachment; filename="' + key.replace('theslowtide', 'TheSlowTide') + '"');
  h.set('cache-control', 'public, max-age=600');
  h.set('access-control-allow-origin', '*');
  return h;
}

export async function onRequestHead({ params }) {
  const key = keyOf(params);
  const src = MAP[key];
  if (!src) return new Response(null, { status: 404 });
  const h = baseHeaders(key);
  try {
    const up = await fetch(src, { method: 'HEAD', redirect: 'follow' });
    const len = up.headers.get('content-length');
    if (len) h.set('content-length', len);
  } catch (e) {}
  return new Response(null, { status: 200, headers: h });
}

export async function onRequestGet({ params }) {
  const key = keyOf(params);
  const src = MAP[key];
  if (!src) return new Response(JSON.stringify({ ok: false, error: 'not_found', file: key }), { status: 404, headers: { 'content-type': 'application/json' } });
  const up = await fetch(src, { method: 'GET', redirect: 'follow' });
  if (!up.ok) return new Response(JSON.stringify({ ok: false, error: 'upstream_' + up.status }), { status: 502, headers: { 'content-type': 'application/json' } });
  const h = baseHeaders(key);
  const len = up.headers.get('content-length');
  if (len) h.set('content-length', len);
  return new Response(up.body, { status: 200, headers: h });
}
