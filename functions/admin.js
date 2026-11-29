export async function onRequest(context) {
  const upstream = await fetch('https://aka.doubaocdn.com/s/aGqUUhqUYc', { cf: { cacheTtl: 300 } });
  const html = await upstream.text();
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
