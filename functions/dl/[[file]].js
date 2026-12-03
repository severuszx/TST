const MAP = {
  'theslowtide-2.0.7.apk': 'https://aka.doubaocdn.com/s/NhJOdQoioN',
  'theslowtide-2.0.6.apk': 'https://aka.doubaocdn.com/s/fThSBfFFJf',
  'theslowtide-2.0.5.apk': 'https://aka.doubaocdn.com/s/Z67aotZVjy',
  'theslowtide-2.0.4.apk': 'https://aka.doubaocdn.com/s/4pKnHYAWyP',
  'theslowtide-2.0.3.apk': 'https://aka.doubaocdn.com/s/hP7YOLm5OZ',
  'theslowtide-2.0.2.apk': 'https://aka.doubaocdn.com/s/nQkVVtiWUV',
  'theslowtide-2.0.1.apk': 'https://aka.doubaocdn.com/s/tYWFP6Uhxy',
  'theslowtide.apk': 'https://aka.doubaocdn.com/s/NhJOdQoioN',
  'latest.apk': 'https://aka.doubaocdn.com/s/NhJOdQoioN',
};

export async function onRequestGet({ request, params }) {
  const raw = (params && params.file) || '';
  const key = String(Array.isArray(raw) ? raw.join('/') : raw).toLowerCase().replace(/^\/+/, '');
  const src = MAP[key];
  if (!src) {
    return new Response(JSON.stringify({ ok: false, error: 'not_found', file: key }), {
      status: 404, headers: { 'content-type': 'application/json' },
    });
  }
  const up = await fetch(src, { method: 'GET', redirect: 'follow' });
  if (!up.ok) {
    return new Response(JSON.stringify({ ok: false, error: 'upstream_' + up.status }), {
      status: 502, headers: { 'content-type': 'application/json' },
    });
  }
  const len = up.headers.get('content-length');
  const h = new Headers();
  h.set('content-type', 'application/vnd.android.package-archive');
  h.set('content-disposition', 'attachment; filename="' + key.replace('theslowtide', 'TheSlowTide') + '"');
  h.set('cache-control', 'public, max-age=600');
  if (len) h.set('content-length', len);
  return new Response(up.body, { status: 200, headers: h });
}
