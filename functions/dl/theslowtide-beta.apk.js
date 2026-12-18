const SRC = 'https://aka.doubaocdn.com/s/pO1vrkoeNT';

export async function onRequestHead() {
  return new Response(null, { status: 302, headers: { location: SRC, 'cache-control': 'no-store' } });
}

export async function onRequestGet() {
  return new Response(null, {
    status: 302,
    headers: {
      location: SRC,
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'content-disposition': 'attachment; filename="TheSlowTide-2.2.0-beta107.apk"',
    },
  });
}
