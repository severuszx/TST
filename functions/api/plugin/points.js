import { json, serverOK } from '../_plugin_shared.js';
export async function onRequestGet({ request, env }) {
  if (!serverOK(request, env)) return json({ ok: false, error: 'bad_token' }, 403, request);
  const names = String(new URL(request.url).searchParams.get('mc') || '').split(',').filter(Boolean).slice(0, 100);
  const out = {};
  for (const n of names) out[n] = 0;
  return json({ ok: true, points: out }, 200, request);
}
export async function onRequestOptions({ request }) { return new Response(null, { headers: json({}, 200, request).headers }); }
