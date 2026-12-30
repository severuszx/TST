// 自研人机验证：服务端签发字符挑战，客户端解码并完成工作量证明。
// GET  /api/challenge  返回 {id, svg, bits, exp}
// POST /api/challenge  返回 {ok, token}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const KEY = 'tst-challenge-2026-v1';
const BITS = 5;
const TTL = 300;

// 与前端完全一致的同步哈希，用于工作量证明校验
function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h >>> 0;
}

function enc(s) {
  return new TextEncoder().encode(s);
}

async function hmac(msg) {
  const k = await crypto.subtle.importKey('raw', enc(KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function codeOf(id) {
  const h = await hmac(id);
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[parseInt(h.slice(i * 2, i * 2 + 2), 16) % ALPHABET.length];
  }
  return out;
}

function svgOf(code) {
  const chars = code.split('').map((c, i) => {
    const x = 18 + i * 34;
    return `<text x="${x}" y="34" font-family="monospace" font-size="26" fill="#182522" transform="rotate(${i % 2 ? 6 : -6} ${x} 30)">${c}</text>`;
  }).join('');
  const noise = '<line x1="6" y1="14" x2="150" y2="42" stroke="#CDD8D2" stroke-width="1"/><line x1="10" y1="46" x2="146" y2="8" stroke="#E7ECE9" stroke-width="1"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="56" viewBox="0 0 160 56" role="img" aria-label="字符验证"><rect width="160" height="56" rx="12" fill="#F1F6F3" stroke="#E7ECE9"/>${noise}${chars}</svg>`;
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function onRequestGet() {
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const code = await codeOf(id);
  return json({ id, svg: svgOf(code), bits: BITS, exp: Math.floor(Date.now() / 1000) + TTL });
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch (e) {
    return json({ ok: false, msg: '请求体无法解析为 JSON' }, 400);
  }
  const { id, ans, nonce, exp } = body || {};
  if (!id || !ans || nonce === undefined) return json({ ok: false, msg: '缺少 id、ans 或 nonce' }, 400);
  if (!exp || Number(exp) < Math.floor(Date.now() / 1000)) return json({ ok: false, msg: '挑战已过期，请刷新验证' }, 400);
  const expect = await codeOf(id);
  if (String(ans).trim().toUpperCase() !== expect) {
    return json({ ok: false, msg: '字符不正确' }, 403);
  }
  if ((fnv(id + ':' + nonce) & ((1 << BITS) - 1)) !== 0) {
    return json({ ok: false, msg: '工作量证明未达标，请重试' }, 403);
  }
  return json({ ok: true, token: await hmac(id + ':' + nonce) });
}
