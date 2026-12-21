const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[?::1\]?$|.*\.local$|.*\.internal$)/i;
const LIMIT = 40;
const buckets = new Map();

function cors(request) {
  const origin = (request && request.headers.get('Origin')) || '';
  const ok = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev', 'http://localhost', 'http://127.0.0.1', 'null'];
  return {
    'Access-Control-Allow-Origin': ok.indexOf(origin) >= 0 ? origin : 'https://theslowtide.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': '*'
  };
}
function json(obj, status, request) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) }
  });
}

function targetURL(base) {
  const b = String(base || '').trim().replace(/\/+$/, '');
  if (!/^https:\/\//i.test(b)) return '';
  try {
    const u = new URL(b);
    if (PRIVATE.test(u.hostname)) return '';
  } catch (e) { return ''; }
  if (/\/chat\/completions$/i.test(b)) return b;
  return b + '/chat/completions';
}

function pickMessage(text) {
  const t = String(text || '').slice(0, 400);
  try {
    const d = JSON.parse(t);
    const m = (d && d.error && (d.error.message || d.error.msg || d.error.code)) || (d && d.msg);
    if (m) return String(m).slice(0, 200);
  } catch (e) {}
  return t.replace(/\s+/g, ' ').slice(0, 200) || '上游未返回内容';
}

function codeOf(status) {
  if (status === 401 || status === 403) return 'bad_key';
  if (status === 402) return 'quota';
  if (status === 404) return 'bad_model';
  if (status === 429) return 'rate';
  if (status >= 500) return 'upstream';
  return 'upstream';
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: cors(context.request) });
}

export async function onRequestGet(context) {
  return json({ ok: true, proxy: 'openai-compatible', stream: true, maxBody: 60000 }, 200, context.request);
}

export async function onRequestPost(context) {
  try {
    return await run(context);
  } catch (e) {
    return json({ ok: false, error: 'exception', msg: String((e && e.message) || e).slice(0, 200) }, 500, context.request);
  }
}

async function run(context) {
  const request = context.request;
  const ip = request.headers.get('CF-Connecting-IP') || '0';
  const now = Date.now();
  const rec = buckets.get(ip) || { n: 0, t: now };
  if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
  rec.n += 1;
  buckets.set(ip, rec);
  if (rec.n > LIMIT) return json({ ok: false, error: 'rate', msg: '本机一分钟内请求过多，稍后再试' }, 429, request);

  let b = {};
  try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_json', msg: '请求内容不是合法 JSON' }, 400, request); }

  const key = String(b.key || '').trim();
  if (!key) return json({ ok: false, error: 'no_key', msg: '未填写 API Key' }, 400, request);
  const url = targetURL(b.base);
  if (!url) return json({ ok: false, error: 'bad_base', msg: '接口地址必须以 https:// 开头，且不能指向内网地址' }, 400, request);
  const model = String(b.model || '').trim();
  if (!model) return json({ ok: false, error: 'no_model', msg: '未填写模型名称' }, 400, request);

  const raw = Array.isArray(b.messages) ? b.messages.slice(-40) : [];
  const messages = [];
  const sys = String(b.system || '').trim();
  if (sys) messages.push({ role: 'system', content: sys.slice(0, 8000) });
  for (const m of raw) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
    if (m.role !== 'user' && m.role !== 'assistant') continue;
    messages.push({ role: m.role, content: m.content.slice(0, 12000) });
  }
  if (!messages.length) return json({ ok: false, error: 'empty', msg: '没有可发送的内容' }, 400, request);

  const payload = {
    model: model,
    messages: messages,
    temperature: Math.max(0, Math.min(2, Number(b.temperature == null ? 1 : b.temperature))),
    max_tokens: Math.max(64, Math.min(8000, Number(b.max_tokens || 1200))),
    stream: !!b.stream
  };

  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, b.stream ? 120000 : 100000);
  let r;
  try {
    r = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify(payload),
      signal: ctl.signal
    });
  } catch (e) {
    clearTimeout(timer);
    return json({ ok: false, error: 'net', msg: '接口地址无法访问，核对地址与网络后重试' }, 502, request);
  }

  if (!r.ok) {
    clearTimeout(timer);
    const t = await r.text().catch(function () { return ''; });
    return json({ ok: false, error: codeOf(r.status), status: r.status, msg: pickMessage(t) }, r.status === 401 || r.status === 403 ? 200 : 502, request);
  }

  if (payload.stream) {
    clearTimeout(timer);
    return new Response(r.body, {
      status: 200,
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-store',
        'x-accel-buffering': 'no',
        ...cors(request)
      }
    });
  }

  const text = await r.text();
  clearTimeout(timer);
  let d = null;
  try { d = JSON.parse(text); } catch (e) {}
  if (!d) return json({ ok: false, error: 'bad_upstream', msg: '上游返回的不是标准 JSON：' + pickMessage(text) }, 502, request);
  const choice = d.choices && d.choices[0];
  const content = choice && choice.message && choice.message.content;
  if (!content) return json({ ok: false, error: 'empty_reply', msg: '模型没有返回正文，检查模型名称或参数' }, 502, request);
  return json({ ok: true, reply: content, usage: d.usage || null, model: d.model || model }, 200, request);
}
