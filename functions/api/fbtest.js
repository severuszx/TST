import { json, cors } from './_tst_shared.js';

export async function onRequest(context) {
  const { request, env } = context;
  return json({ ok: true, db: !!(env && env.TST_DB), key: String((env && env.RESEND_KEY) ? 'set' : 'none') }, 200, cors(request));
}
