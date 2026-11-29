function cors(request) {
  const origin = request.headers.get('Origin') || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.includes(origin) ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };
}
function json(obj, status, request) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) } });
}
function b64(s) {
  const bytes = new TextEncoder().encode(String(s == null ? '' : s));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const want = env.TST_TOKEN || env.TST_STATUS_TOKEN || '';
  if (!want || String(url.searchParams.get('token') || '') !== want) return json({ ok: false, error: 'bad_token' }, 403, request);
  const db = env.TST_DB;
  if (!db) return json({ ok: false, error: 'no_db', tasks: [] }, 200, request);
  let rows = [];
  try {
    const r = await db.prepare('SELECT id,kind,payload FROM outbox WHERE state=0 ORDER BY id ASC LIMIT 20').all();
    rows = (r && r.results) || [];
    if (rows.length) {
      const ids = rows.map(function (x) { return x.id; });
      await db.prepare('UPDATE outbox SET state=1 WHERE id IN (' + ids.join(',') + ')').run();
    }
  } catch (e) {
    return json({ ok: false, error: 'db_error', tasks: [] }, 200, request);
  }
  const tasks = rows.map(function (x) {
    let p = {};
    try { p = JSON.parse(x.payload || '{}'); } catch (e) { p = {}; }
    return { id: x.id, kind: x.kind, data: p };
  });
  if (String(url.searchParams.get('fmt') || '') === 'line') {
    const lines = tasks.map(function (t) {
      if (t.kind === 'chat') return t.id + '\tchat\t' + b64(t.data.name || '官网') + '\t' + b64(t.data.msg || '');
      if (t.kind === 'dm') return t.id + '\tdm\t' + b64(t.data.to || '') + '\t' + b64(t.data.from || '官网') + '\t' + b64(t.data.msg || '') + '\t' + b64(t.data.mc || '');
      return t.id + '\tcmd\t' + b64(t.data.cmd || '') + '\t' + b64(t.data.by || 'admin');
    });
    return new Response(lines.join('\n'), { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) } });
  }
  return json({ ok: true, tasks: tasks }, 200, request);
}
export async function onRequestOptions(context) {
  return new Response(null, { headers: cors(context.request) });
}
