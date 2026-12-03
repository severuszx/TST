const MAP = {
  'theslowtide-2.2.0-beta1.apk': 'https://aka.doubaocdn.com/s/2eZeQKmsh8',
  'theslowtide-beta.apk': 'https://aka.doubaocdn.com/s/2eZeQKmsh8',
  'theslowtide-2.1.1.apk': 'https://aka.doubaocdn.com/s/qdF2oxGkJy',
  'theslowtide-2.1.0.apk': 'https://aka.doubaocdn.com/s/C2nGFt6fI2',
  'theslowtide-2.0.14.apk': 'https://aka.doubaocdn.com/s/FVkeTXNrNG',
  'theslowtide-2.0.13.apk': 'https://aka.doubaocdn.com/s/Enk0SasH91',
  'theslowtide-2.0.12.apk': 'https://aka.doubaocdn.com/s/DBkd6rWusf',
  'theslowtide.apk': 'https://aka.doubaocdn.com/s/qdF2oxGkJy',
  'latest.apk': 'https://aka.doubaocdn.com/s/qdF2oxGkJy',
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
  return new Response(null, { status: 200, headers: baseHeaders(keyOf(params)) });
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
