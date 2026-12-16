const SRC = 'https://aka.doubaocdn.com/s/UWxt8QR7IT';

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
      'content-disposition': 'attachment; filename="TSTLauncher-Android-1.0.0.apk"',
    },
  });
}
