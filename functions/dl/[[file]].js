const MAP = {
  'theslowtide-2.2.0-beta41.apk': 'https://aka.doubaocdn.com/s/vroqVyjzzb',
  'theslowtide-beta.apk': 'https://aka.doubaocdn.com/s/vroqVyjzzb',
  'theslowtide-2.2.0-beta40.apk': 'https://aka.doubaocdn.com/s/c7MVGqXaHh',
  'theslowtide-2.2.0-beta39.apk': 'https://aka.doubaocdn.com/s/N312jViEk9',
  'theslowtide-2.2.0-beta38.apk': 'https://aka.doubaocdn.com/s/4e9pFPQFmj',
  'theslowtide-2.2.0-beta37.apk': 'https://aka.doubaocdn.com/s/U7VbhV9svV',
  'theslowtide-2.2.0-beta36.apk': 'https://aka.doubaocdn.com/s/HkEzvGsVnw',
  'theslowtide-2.2.0-beta35.apk': 'https://aka.doubaocdn.com/s/MT0o6AXLWD',
  'theslowtide-2.2.0-beta34.apk': 'https://aka.doubaocdn.com/s/n8fKruqwIf',
  'theslowtide-2.2.0-beta33.apk': 'https://aka.doubaocdn.com/s/y5plVIjI3C',
  'theslowtide-2.2.0-beta32.apk': 'https://aka.doubaocdn.com/s/w4L72VRz0q',
  'theslowtide-2.2.0-beta31.apk': 'https://aka.doubaocdn.com/s/7IBxhjU7KL',
  'theslowtide-2.2.0-beta30.apk': 'https://aka.doubaocdn.com/s/HGebBmRxIa',
  'theslowtide-2.2.0-beta29.apk': 'https://aka.doubaocdn.com/s/Q9FUfFeSAf',
  'theslowtide-2.2.0-beta28.apk': 'https://aka.doubaocdn.com/s/iUoicO574G',
  'theslowtide-2.2.0-beta27.apk': 'https://aka.doubaocdn.com/s/HmFhugvcGH',
  'theslowtide-2.2.0-beta26.apk': 'https://aka.doubaocdn.com/s/mZYojhjieU',
  'theslowtide-2.2.0-beta25.apk': 'https://aka.doubaocdn.com/s/dQBBc4CZYH',
  'theslowtide-2.2.0-beta24.apk': 'https://aka.doubaocdn.com/s/rRtY8QfeIx',
  'theslowtide-2.2.0-beta23.apk': 'https://aka.doubaocdn.com/s/9wOe2porp2',
  'theslowtide-2.2.0-beta22.apk': 'https://aka.doubaocdn.com/s/qVNyZ3aSl4',
  'theslowtide-2.2.0-beta21.apk': 'https://aka.doubaocdn.com/s/KYXUUZC27w',
  'theslowtide-2.2.0-beta20.apk': 'https://aka.doubaocdn.com/s/a7P02QzyQ6',
  'theslowtide-2.2.0-beta19.apk': 'https://aka.doubaocdn.com/s/woyyClquBa',
  'theslowtide-2.2.0-beta18.apk': 'https://aka.doubaocdn.com/s/vtRnNfCjn0',
  'theslowtide-2.2.0-beta17.apk': 'https://aka.doubaocdn.com/s/SqOp51Q16K',
  'theslowtide-2.2.0-beta16.apk': 'https://aka.doubaocdn.com/s/LZDkBQwhiT',
  'theslowtide-2.2.0-beta15.apk': 'https://aka.doubaocdn.com/s/RaSJ7EoY0E',
  'theslowtide-2.2.0-beta14.apk': 'https://aka.doubaocdn.com/s/W5DUhaLJIl',
  'theslowtide-2.2.0-beta13.apk': 'https://aka.doubaocdn.com/s/VoUNqCpubM',
  'theslowtide-2.2.0-beta12.apk': 'https://aka.doubaocdn.com/s/uA5uWXYPLG',
  'theslowtide-2.2.0-beta11.apk': 'https://aka.doubaocdn.com/s/sw25BltYyX',
  'theslowtide-2.2.0-beta10.apk': 'https://aka.doubaocdn.com/s/F1VvuXTu66',
  'theslowtide-2.2.0-beta9.apk': 'https://aka.doubaocdn.com/s/Sp0PPxQEsU',
  'theslowtide-2.2.0-beta8.apk': 'https://aka.doubaocdn.com/s/iFHX2lAUTV',
  'theslowtide-2.2.0-beta7.apk': 'https://aka.doubaocdn.com/s/O4bbWFkhHy',
  'theslowtide-2.1.1.apk': 'https://aka.doubaocdn.com/s/qdF2oxGkJy',
  'theslowtide-2.1.0.apk': 'https://aka.doubaocdn.com/s/C2nGFt6fI2',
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
