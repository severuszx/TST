// 同源中转：客户端在自己的网络里能打开站点，就用站点去取外部文件再流回来
const ALLOW = [
  'aka.doubaocdn.com',
  'raw.githubusercontent.com',
  'cdn.jsdelivr.net',
  'gh-proxy.com',
  'ghfast.top',
  'resources.download.minecraft.net',
  'launchermeta.mojang.com',
  'piston-data.mojang.com',
  'packages.termux.dev',
  'repo1.maven.org',
  'libraries.minecraft.net',
];

function allowed(host) {
  const h = (host || '').toLowerCase();
  for (const a of ALLOW) {
    if (h === a || h.endsWith('.' + a)) return true;
  }
  if (h.endsWith('byteimg.com')) return true;
  return false;
}

export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const target = u.searchParams.get('u');
  if (!target) return new Response('缺少 u 参数', { status: 400 });
  let t;
  try {
    t = new URL(target);
  } catch (e) {
    return new Response('u 参数不是合法地址', { status: 400 });
  }
  if (t.protocol !== 'https:' && t.protocol !== 'http:') {
    return new Response('协议不支持', { status: 400 });
  }
  if (!allowed(t.hostname)) {
    return new Response('域名不在中转白名单：' + t.hostname, { status: 403 });
  }

  const headers = new Headers();
  const range = request.headers.get('range');
  if (range) headers.set('range', range);
  headers.set('user-agent', 'TSTProxy/1.0');
  headers.set('accept-encoding', 'identity');

  let r;
  try {
    r = await fetch(t.toString(), { headers });
  } catch (e) {
    return new Response('上游请求失败：' + (e && e.message ? e.message : 'unknown'), { status: 502 });
  }
  if (r.status >= 400) {
    return new Response('上游返回 ' + r.status, { status: 502 });
  }

  const out = new Headers();
  out.set('content-type', r.headers.get('content-type') || 'application/octet-stream');
  const len = r.headers.get('content-length');
  if (len) out.set('content-length', len);
  const cr = r.headers.get('content-range');
  if (cr) out.set('content-range', cr);
  const ar = r.headers.get('accept-ranges');
  if (ar) out.set('accept-ranges', ar);
  out.set('cache-control', 'no-store');
  out.set('access-control-allow-origin', '*');
  out.set('x-proxy-status', String(r.status));
  return new Response(r.body, { status: r.status === 206 ? 206 : 200, headers: out });
}

export async function onRequestHead({ request }) {
  const r = await onRequestGet({ request });
  return new Response(null, { status: r.status, headers: r.headers });
}
