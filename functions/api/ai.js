/* TST AI 转发接口 v2
 * 只做 OpenAI 兼容中转：校验参数、限流、超时、错误归一、SSE 透传。
 * 不记录请求正文，不写日志，不落库。
 */

const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1\]?$|.*\.local$|.*\.internal$|.*\.localhost$)/i;
const ALLOWED_ORIGIN = ['https://theslowtide.pages.dev', 'https://theslowtidefk.pages.dev'];
const RATE = 40;
const MAX_BODY = 60000;
const buckets = new Map();

function originOK(request) {
  const o = (request && request.headers.get('Origin')) || '';
  if (!o || o === 'null') return true;
  if (ALLOWED_ORIGIN.indexOf(o) >= 0) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(o)) return true;
  if (/^https?:\/\/([a-z0-9-]+\.)?theslowtide\.pages\.dev$/i.test(o)) return true;
  if (/^capacitor:\/\//i.test(o) || /^file:\/\//i.test(o)) return true;
  return false;
}

function cors(request) {
  const o = (request && request.headers.get('Origin')) || '';
  const allow = o && originOK(request) ? o : ALLOWED_ORIGIN[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(obj, status, request) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-TST-Proxy': '2'
    }, cors(request))
  });
}

function targetURL(base) {
  const b = String(base || '').trim().replace(/\/+$/, '');
  if (!/^https:\/\//i.test(b)) return '';
  let u;
  try { u = new URL(b); } catch (e) { return ''; }
  if (PRIVATE.test(u.hostname)) return '';
  if (u.port && u.port !== '443') return '';
  if (/\/chat\/completions$/i.test(b)) return b;
  return b + '/chat/completions';
}

function codeOf(status) {
  if (status === 401 || status === 403) return 'bad_key';
  if (status === 402) return 'quota';
  if (status === 404) return 'bad_model';
  if (status === 429) return 'rate';
  if (status === 400 || status === 422) return 'bad_upstream';
  if (status >= 500) return 'upstream';
  return 'exception';
}

function pickMessage(text, key) {
  const t = String(text || '');
  let out = '';
  try {
    const d = JSON.parse(t.slice(0, 4000));
    const e = d && (d.error || d);
    out = (e && (e.message || e.msg || e.detail || e.code)) || (d && d.msg) || '';
    if (typeof out === 'object') out = JSON.stringify(out);
  } catch (e) {}
  if (!out) out = t;
  out = String(out).replace(/\s+/g, ' ').trim().slice(0, 220);
  if (key) out = out.split(key).join('****');
  return out || '上游未返回原因';
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: cors(context.request) });
}

export async function onRequestGet(context) {
  return json({
    ok: true,
    proxy: 'openai-compatible',
    version: 2,
    stream: true,
    maxBody: MAX_BODY,
    ratePerMinute: RATE,
    hint: 'POST { key, base, model, messages, temperature, top_p, max_tokens, system, stream }'
  }, 200, context.request);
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

  if (!originOK(request)) {
    return json({ ok: false, error: 'forbidden_origin', msg: '来源站点不在允许名单内' }, 403, request);
  }

  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || '0';
  const now = Date.now();
  const rec = buckets.get(ip) || { n: 0, t: now };
  if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
  rec.n += 1;
  buckets.set(ip, rec);
  if (buckets.size > 4000) buckets.clear();
  if (rec.n > RATE) {
    return json({ ok: false, error: 'rate_local', msg: '本机一分钟内请求达到 ' + RATE + ' 次上限' }, 429, request);
  }

  const declared = Number(request.headers.get('content-length') || 0);
  if (declared && declared > MAX_BODY) {
    return json({ ok: false, error: 'too_large', msg: '请求体超过 ' + MAX_BODY + ' 字节，缩短历史或输入' }, 413, request);
  }

  let b = {};
  try { b = await request.json(); } catch (e) {
    return json({ ok: false, error: 'bad_json', msg: '请求内容不是合法 JSON' }, 400, request);
  }

  const key = String(b.key || '').trim();
  if (!key) return json({ ok: false, error: 'no_key', msg: '未填写 API Key' }, 400, request);
  if (key.length < 8 || /\s/.test(key)) {
    return json({ ok: false, error: 'bad_key', msg: 'Key 长度不足 8 位或含空格，检查是否复制完整' }, 400, request);
  }
  const url = targetURL(b.base);
  if (!url) {
    return json({ ok: false, error: 'bad_base', msg: '接口地址需为 https 公网地址，且使用 443 端口' }, 400, request);
  }
  const model = String(b.model || '').trim();
  if (!model) return json({ ok: false, error: 'no_model', msg: '未填写模型名称' }, 400, request);

  const raw = Array.isArray(b.messages) ? b.messages.slice(-60) : [];
  const messages = [];
  const sys = String(b.system || '').trim();
  if (sys) messages.push({ role: 'system', content: sys.slice(0, 8000) });
  for (const m of raw) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
    if (m.role !== 'user' && m.role !== 'assistant') continue;
    messages.push({ role: m.role, content: m.content.slice(0, 16000) });
  }
  if (!messages.filter(function (m) { return m.role !== 'system'; }).length) {
    return json({ ok: false, error: 'empty', msg: '没有可发送的内容' }, 400, request);
  }

  const stream = !!b.stream;
  const payload = {
    model: model,
    messages: messages,
    temperature: Math.max(0, Math.min(2, Number(b.temperature == null ? 1 : b.temperature))),
    max_tokens: Math.max(64, Math.min(8000, Number(b.max_tokens || 1200))),
    stream: stream
  };
  if (b.top_p != null) payload.top_p = Math.max(0, Math.min(1, Number(b.top_p)));

  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, stream ? 150000 : 120000);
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
    const m = String((e && e.message) || e);
    const timeout = /abort|timeout/i.test(m);
    return json({
      ok: false,
      error: timeout ? 'timeout' : 'net',
      msg: timeout ? '上游 ' + (stream ? 150 : 120) + ' 秒未响应' : '接口地址不可达：' + m.slice(0, 120)
    }, 504, request);
  }

  if (!r.ok) {
    clearTimeout(timer);
    const t = await r.text().catch(function () { return ''; });
    return json({
      ok: false,
      error: codeOf(r.status),
      status: r.status,
      msg: pickMessage(t, key)
    }, r.status, request);
  }

  const ct = (r.headers.get('content-type') || '').toLowerCase();

  if (stream && ct.indexOf('event-stream') >= 0) {
    clearTimeout(timer);
    return new Response(r.body, {
      status: 200,
      headers: Object.assign({
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-store',
        'x-accel-buffering': 'no',
        'X-TST-Proxy': '2'
      }, cors(request))
    });
  }

  const text = await r.text();
  clearTimeout(timer);
  let d = null;
  try { d = JSON.parse(text); } catch (e) {}
  if (!d) {
    return json({ ok: false, error: 'bad_upstream', msg: '上游返回的不是 JSON：' + pickMessage(text, key) }, 502, request);
  }
  if (d.error) {
    return json({
      ok: false,
      error: codeOf(r.status || 502),
      status: r.status || 502,
      msg: pickMessage(text, key)
    }, 502, request);
  }
  const choice = d.choices && d.choices[0];
  const msg = choice && choice.message;
  const content = (msg && (msg.content || msg.reasoning_content)) || '';
  if (!String(content).trim()) {
    return json({ ok: false, error: 'empty_reply', msg: '模型未返回正文，finish_reason=' + ((choice && choice.finish_reason) || '未知') }, 200, request);
  }
  return json({ ok: true, reply: content, usage: d.usage || null, model: d.model || model }, 200, request);
}
