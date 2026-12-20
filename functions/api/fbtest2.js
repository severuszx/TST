export async function onRequest(context) {
  const { request, env } = context;
  const body = JSON.stringify({ ok: true, db: !!(env && env.TST_DB), key: !!(env && env.RESEND_KEY), from: !!(env && env.MAIL_FROM) });
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' } });
}
