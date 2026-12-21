/* TST AI 工具 · 核心层 v2
 * 职责：配置档、会话存储、提示词库、Markdown 渲染、SSE 流式客户端、错误归一、备份恢复。
 * 约束：不依赖任何第三方库，兼容 Android WebView（ES5 语法）。
 */
(function () {
  'use strict';

  var KEY = {
    cfg: 'tst_ai_cfg_v2',
    sess: 'tst_ai_sess_v2',
    lib: 'tst_ai_lib_v2'
  };
  var OLD = {
    profiles: 'tst_ai_profiles_v1',
    active: 'tst_ai_active_v1',
    sessions: 'tst_ai_sessions_v1',
    prompts: 'tst_ai_prompts_v1'
  };
  var LIMIT = { profiles: 12, sessions: 80, prompts: 60, messages: 240, bodyMB: 2 };

  var PRESETS = [
    { id: 'deepseek', name: 'DeepSeek', base: 'https://api.deepseek.com/v1', models: ['deepseek-chat', 'deepseek-reasoner'], ctx: 65536, note: 'chat 为通用对话，reasoner 会先输出推理过程。' },
    { id: 'openai', name: 'OpenAI', base: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1', 'gpt-4.1-mini', 'o4-mini'], ctx: 131072, note: 'o 系列不支持温度与系统提示，填写后会被忽略。' },
    { id: 'moonshot', name: 'Moonshot / Kimi', base: 'https://api.moonshot.cn/v1', models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k', 'kimi-k2-0711-preview'], ctx: 131072, note: '上下文长度随模型后缀变化，8k 模型长对话易被截断。' },
    { id: 'ark', name: '火山方舟（豆包）', base: 'https://ark.cn-beijing.volces.com/api/v3', models: ['doubao-seed-1-6-250615', 'doubao-1-5-pro-32k-250115'], ctx: 131072, note: '模型名也可填控制台里的推理接入点 ID（ep- 开头）。' },
    { id: 'dashscope', name: '通义千问', base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-plus', 'qwen-max', 'qwen-turbo', 'qwen3-235b-a22b'], ctx: 131072, note: '使用兼容模式地址，不要填 DashScope 原生接口。' },
    { id: 'zhipu', name: '智谱 GLM', base: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-plus', 'glm-4-air', 'glm-4-flash'], ctx: 131072, note: 'glm-4-flash 免费额度较多，适合先试通链路。' },
    { id: 'openrouter', name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', models: ['deepseek/deepseek-chat', 'openai/gpt-4o-mini', 'anthropic/claude-sonnet-4', 'google/gemini-2.5-pro'], ctx: 131072, note: '一个密钥可调多家模型，模型名须带厂商前缀。' },
    { id: 'custom', name: '自定义', base: '', models: [], ctx: 32768, note: '填任何 OpenAI 兼容地址，例如自建 one-api、new-api 网关。' }
  ];

  var ERR = {
    no_key: '没有填写 API Key。打开「接口配置」补上密钥再发送。',
    bad_base: '接口地址必须是 https 公网地址。形如 https://api.deepseek.com/v1，末尾可带 /v1。',
    no_model: '没有填写模型名称。在「接口配置」里填服务商给出的模型 ID。',
    bad_key: '密钥无效，或该密钥没有这个模型的权限（401 / 403）。核对密钥是否复制完整、是否已开通该模型。',
    quota: '账户余额或额度不足（402）。到服务商控制台充值后重试。',
    bad_model: '模型名称不存在（404）。核对模型 ID 拼写，或该模型已下线。',
    rate: '触发服务商限流（429）。等 20 秒再发，或降低发送频率。',
    upstream: '服务商返回 5xx，属对方服务异常。等 1 至 2 分钟重试。',
    net: '没有连上本站转发接口。检查本机网络；公司网络或代理拦截 /api/ai 时也会出现这条。',
    timeout: '超过 120 秒仍未完成。缩短输入、把单次上限调低后重试。',
    empty_reply: '模型返回了空正文。多为内容命中了安全策略，改写提示后重试。',
    bad_upstream: '上游返回的不是 OpenAI 兼容格式。核对接口地址，多数服务商要求以 /v1 结尾。',
    rate_local: '本站转发接口每分钟 40 次上限已到。等一会儿再发。',
    exception: '转发层异常。先重试一次；连续出现请把时间与模型名提交到反馈页。',
    no_json: '接口返回的不是 JSON。地址多半指向了网页而不是 API。',
    too_large: '请求体超过 6 万字节。精简上下文后再发。',
    aborted: '已停止生成。'
  };

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) { localStorage.removeItem(k); return null; }
      localStorage.setItem(k, v);
      return v;
    } catch (e) { return null; }
  }
  function json(k, def) {
    var raw = ls(k);
    if (!raw) return def;
    try {
      var v = JSON.parse(raw);
      return v == null ? def : v;
    } catch (e) { return def; }
  }
  function put(k, v) {
    try { ls(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function clamp(n, a, b) {
    n = Number(n);
    if (!isFinite(n)) n = a;
    return Math.max(a, Math.min(b, n));
  }
  function escHTML(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function presetOf(id) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i];
    return PRESETS[PRESETS.length - 1];
  }
  function blankProfile(presetId) {
    var ps = presetOf(presetId || 'deepseek');
    return {
      id: uid(), name: '', provider: ps.id, base: ps.base, key: '',
      model: ps.models[0] || '', ctx: ps.ctx, temp: 1, topP: 1,
      maxTokens: 1200, history: 24, system: '', stream: true
    };
  }
  function cfg() {
    var c = json(KEY.cfg, null);
    if (!c || !c.profiles) c = { activeId: '', profiles: [] };
    if (!c.profiles.length) c.activeId = '';
    return c;
  }
  function saveCfg(c) {
    if (!c.profiles.length) c.activeId = '';
    else if (!c.activeId) c.activeId = c.profiles[0].id;
    c.profiles = c.profiles.slice(0, LIMIT.profiles);
    return put(KEY.cfg, c);
  }
  function profileList() { return cfg().profiles; }
  function activeProfile() {
    var c = cfg();
    for (var i = 0; i < c.profiles.length; i++) if (c.profiles[i].id === c.activeId) return c.profiles[i];
    return c.profiles[0] || null;
  }
  function setActive(id) {
    var c = cfg();
    for (var i = 0; i < c.profiles.length; i++) if (c.profiles[i].id === id) { c.activeId = id; return saveCfg(c); }
    return false;
  }

  function sessions() {
    var list = json(KEY.sess, []);
    if (!(list instanceof Array)) list = [];
    return list;
  }
  function saveSessions(list) {
    list = (list || []).slice(0, LIMIT.sessions);
    for (var i = 0; i < list.length; i++) {
      if (list[i].messages && list[i].messages.length > LIMIT.messages) {
        list[i].messages = list[i].messages.slice(-LIMIT.messages);
      }
    }
    return put(KEY.sess, list);
  }
  function blankSession(profileId, title) {
    return {
      id: uid(), title: title || '', pinned: false,
      created: Date.now(), updated: Date.now(),
      profileId: profileId || '', messages: [], draft: '', tokens: { in: 0, out: 0 }
    };
  }
  function sortSessions(list) {
    return list.slice().sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return (b.updated || 0) - (a.updated || 0);
    });
  }
  function sessionTokens(s) {
    var n = 0;
    for (var i = 0; i < (s.messages || []).length; i++) n += estimate(s.messages[i].content || '');
    return n;
  }

  var SEED_LIB = [
    { group: '写作', name: '公告改写', text: '把下面的内容改写成服务器公告：书面语，不用口语与表情，先结论后细节，保留全部时间、数量与链接。\n\n原文：\n' },
    { group: '写作', name: '文案校对', text: '校对下面的文案。只改错字、标点、搭配与口语化表达，保持原意与原有格式。逐条列出改动前后。\n\n原文：\n' },
    { group: '开发', name: '排查报错', text: '下面是报错与相关代码。按「现象 → 根因 → 改法」三段回答，改法给出可直接替换的代码，不要解释基础知识。\n\n报错：\n代码：\n' },
    { group: '开发', name: '写函数', text: '用 {{语言}} 写一个函数：{{需求}}。要求：边界条件处理完整、参数校验明确、不引入第三方库、附三行调用示例。' },
    { group: '开发', name: '审查改动', text: '审查下面的改动，只指出会导致错误、性能退化或安全问题的地方，按严重程度排序，每条给出文件与行号、问题和改法。\n\n改动：\n' },
    { group: '运维', name: '日志归因', text: '下面是日志片段。找出真正的首个错误，说明触发链路，给出验证命令。不确定的地方标注「待确认」，不要猜测。\n\n日志：\n' },
    { group: '阅读', name: '长文摘要', text: '把下面的内容压缩成不超过 {{字数}} 字的摘要：先一句结论，再列 3 至 5 条要点，删去例子与修饰。\n\n正文：\n' },
    { group: '阅读', name: '翻译', text: '把下面的内容翻译成{{目标语言}}。技术名词保留原文并在首次出现处加括号注释，不添加原文没有的信息。\n\n原文：\n' },
    { group: '游戏', name: '指令生成', text: '生成 Minecraft 基岩版 1.21 指令：{{需求}}。要求：只给可执行的单条指令，说明每个选择器参数的作用，不要分步骤讲解。' },
    { group: '游戏', name: '活动方案', text: '为服务器设计一场 {{主题}} 活动。给出规则、赛程、判定方式、奖励与需要的管理员指令，控制在 400 字内。' }
  ];
  function promptLib() {
    var lib = json(KEY.lib, null);
    if (!lib || !(lib instanceof Array) || !lib.length) {
      lib = SEED_LIB.map(function (x) { return { id: uid(), group: x.group, name: x.name, text: x.text }; });
      put(KEY.lib, lib);
    }
    return lib;
  }
  function savePromptLib(lib) { return put(KEY.lib, (lib || []).slice(0, LIMIT.prompts)); }
  function fillVars(text, values) {
    return String(text || '').replace(/\{\{\s*([^}]{1,16}?)\s*\}\}/g, function (m, k) {
      var v = values && values[k];
      return v == null || v === '' ? '【' + k + '】' : v;
    });
  }

  function estimate(s) {
    s = String(s == null ? '' : s);
    var cjk = 0, other = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c > 0x2e7f) cjk++; else other++;
    }
    return Math.ceil(cjk * 1.05 + other / 3.6);
  }
  function fmtTok(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 1000000) return (n / 1000).toFixed(n < 10000 ? 1 : 0) + 'k';
    return (n / 1000000).toFixed(1) + 'M';
  }

  function inline(s) {
    var out = escHTML(s);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    out = out.replace(/(https?:\/\/[^\s<>")]+)/g, function (m) {
      var tail = '';
      var cut = m.replace(/[.,;:!?)]+$/, '');
      if (cut !== m) { tail = m.slice(cut.length); m = cut; }
      return '<a href="' + m + '" target="_blank" rel="noopener noreferrer">' + m + '</a>' + tail;
    });
    return out;
  }

  function renderMD(src) {
    var text = String(src == null ? '' : src).replace(/\r\n/g, '\n');
    var blocks = [];
    text = text.replace(/```([^\n`]*)\n([\s\S]*?)(?:```|$)/g, function (m, lang, code) {
      var i = blocks.length;
      blocks.push({ lang: String(lang || '').trim(), code: code.replace(/\n$/, '') });
      return '\u0000B' + i + '\u0000';
    });
    var lines = text.split('\n');
    var html = [], buf = [], list = null, quote = [];

    function flushP() {
      if (!buf.length) return;
      html.push('<p>' + inline(buf.join('\n')).replace(/\n/g, '<br>') + '</p>');
      buf = [];
    }
    function flushList() {
      if (!list) return;
      html.push('<' + list.tag + '>' + list.items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</' + list.tag + '>');
      list = null;
    }
    function flushAll() { flushP(); flushList(); }
    function isRow(s) { return s.indexOf('|') >= 0 && s.trim().slice(0, 1) === '|'; }
    function cells(s) {
      var t = s.trim();
      if (t.charAt(0) === '|') t = t.slice(1);
      if (t.charAt(t.length - 1) === '|') t = t.slice(0, -1);
      return t.split('|').map(function (x) { return x.trim(); });
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var token = line.match(/^\u0000B(\d+)\u0000$/);
      if (token) {
        flushAll();
        var b = blocks[Number(token[1])] || { lang: '', code: '' };
        html.push('<div class="ai-pre" data-lang="' + escHTML(b.lang) + '"><code>' + escHTML(b.code) + '</code></div>');
        continue;
      }
      var t = line.trim();
      if (!t) { flushAll(); continue; }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { flushAll(); html.push('<hr>'); continue; }
      var h = t.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        flushAll();
        var lv = Math.min(6, h[1].length + 1);
        html.push('<h' + lv + '>' + inline(h[2]) + '</h' + lv + '>');
        continue;
      }
      if (isRow(t) && i + 1 < lines.length && /^\|?[\s:-]*-[\s|:-]*$/.test(lines[i + 1].trim())) {
        flushAll();
        var head = cells(t);
        var body = [];
        i += 2;
        while (i < lines.length && isRow(lines[i])) { body.push(cells(lines[i])); i++; }
        i--;
        html.push('<table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
          + body.map(function (r) {
            return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table>');
        continue;
      }
      var q = t.match(/^>\s?(.*)$/);
      if (q) { flushP(); flushList(); quote.push(q[1]); continue; }
      if (quote.length) {
        html.push('<blockquote>' + inline(quote.join('\n')).replace(/\n/g, '<br>') + '</blockquote>');
        quote = [];
      }
      var ul = t.match(/^[-*+]\s+(.*)$/);
      var ol = t.match(/^(\d+)[.)]\s+(.*)$/);
      if (ul || ol) {
        flushP();
        var tag = ul ? 'ul' : 'ol';
        if (!list || list.tag !== tag) { flushList(); list = { tag: tag, items: [] }; }
        list.items.push(ul ? ul[1] : ol[2]);
        continue;
      }
      flushList();
      buf.push(line);
    }
    flushAll();
    if (quote.length) html.push('<blockquote>' + inline(quote.join('\n')).replace(/\n/g, '<br>') + '</blockquote>');
    return html.join('');
  }

  function codeOf(status) {
    if (status === 401 || status === 403) return 'bad_key';
    if (status === 402) return 'quota';
    if (status === 404) return 'bad_model';
    if (status === 429) return 'rate';
    if (status >= 500) return 'upstream';
    if (status === 400 || status === 422) return 'bad_upstream';
    return 'exception';
  }
  function pickMessage(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj.slice(0, 200);
    var e = obj.error || obj;
    var m = e.message || e.msg || e.detail || e.code || '';
    if (typeof m !== 'string') {
      try { m = JSON.stringify(m); } catch (x) { m = ''; }
    }
    return String(m).slice(0, 200);
  }

  function buildBody(opt) {
    var p = opt.profile || {};
    var hist = opt.messages || [];
    var max = Math.max(2, Number(p.history) || 24);
    var msgs = [];
    for (var i = Math.max(0, hist.length - max); i < hist.length; i++) {
      var m = hist[i];
      if (!m || (m.role !== 'user' && m.role !== 'assistant')) continue;
      var c = String(m.content || '');
      if (!c.trim()) continue;
      msgs.push({ role: m.role, content: c.slice(0, 24000) });
    }
    return {
      key: p.key || '', base: p.base || '', model: p.model || '',
      system: opt.system != null ? opt.system : (p.system || ''),
      messages: msgs,
      temperature: p.temp == null ? 1 : p.temp,
      top_p: p.topP == null ? 1 : p.topP,
      max_tokens: opt.maxTokens || p.maxTokens || 1200,
      stream: opt.stream !== false && p.stream !== false
    };
  }

  function streamChat(opt) {
    opt = opt || {};
    var body = buildBody(opt);
    var missing = '';
    if (!body.key) missing = 'no_key';
    else if (!body.model) missing = 'no_model';
    else if (!/^https:\/\/[^\s]+$/i.test(body.base)) missing = 'bad_base';
    if (missing) return Promise.resolve({ ok: false, error: missing });

    var ctl = null;
    var aborted = false;
    try { ctl = new AbortController(); } catch (e) { ctl = null; }
    if (typeof opt.onAbort === 'function') {
      opt.onAbort(function () {
        aborted = true;
        if (ctl) { try { ctl.abort(); } catch (e) {} }
      });
    }
    var started = Date.now();
    var first = 0;
    var text = '', think = '';
    var timer = setTimeout(function () {
      if (ctl) { try { ctl.abort(); } catch (e) {} }
    }, 150000);

    function done(res) {
      clearTimeout(timer);
      res = res || {};
      res.text = text;
      res.think = think;
      res.stats = {
        first: first ? first - started : 0,
        ms: Date.now() - started,
        chars: text.length,
        tokens: estimate(text)
      };
      return res;
    }

    return fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (raw) {
          var obj = null;
          try { obj = JSON.parse(raw); } catch (e) {}
          var code = (obj && obj.error) || codeOf(r.status);
          var detail = (obj && (obj.msg || pickMessage(obj.detail))) || pickMessage(obj) || String(raw || '').slice(0, 160);
          return done({ ok: false, error: ERR[code] ? code : codeOf(r.status), detail: detail });
        }, function () {
          return done({ ok: false, error: codeOf(r.status) });
        });
      }
      var ct = (r.headers.get('content-type') || '').toLowerCase();
      if (body.stream && ct.indexOf('event-stream') >= 0 && r.body && r.body.getReader) {
        var reader = r.body.getReader();
        var dec = new TextDecoder('utf-8');
        var tmp = '';
        function pump() {
          return reader.read().then(function (step) {
            if (step.done) return done({ ok: true });
            tmp += dec.decode(step.value, { stream: true });
            var lines = tmp.split('\n');
            tmp = lines.pop();
            for (var i = 0; i < lines.length; i++) {
              var ln = lines[i].trim();
              if (!ln || ln.slice(0, 5) !== 'data:') continue;
              var payload = ln.slice(5).trim();
              if (payload === '[DONE]') continue;
              var j = null;
              try { j = JSON.parse(payload); } catch (e) { continue; }
              if (j.error) {
                var ec = codeOf(j.error.code || 500);
                return done({ ok: false, error: ec, detail: pickMessage(j) });
              }
              var ch = (j.choices && j.choices[0]) || {};
              var d = ch.delta || {};
              var piece = d.content;
              if (typeof piece === 'string' && piece) {
                if (!first) first = Date.now();
                text += piece;
                if (opt.onDelta) opt.onDelta(piece, text);
              }
              var tp = d.reasoning_content || d.reasoning;
              if (typeof tp === 'string' && tp) {
                if (!first) first = Date.now();
                think += tp;
                if (opt.onThink) opt.onThink(tp, think);
              }
            }
            return pump();
          });
        }
        return pump().then(null, function (e) {
          if (aborted) return done({ ok: false, error: 'aborted' });
          return done({ ok: false, error: 'net', detail: String((e && e.message) || e || '') });
        });
      }
      return r.text().then(function (raw) {
        var j = null;
        try { j = JSON.parse(raw); } catch (e) {
          return done({ ok: false, error: 'no_json', detail: String(raw || '').slice(0, 160) });
        }
        if (j.error) return done({ ok: false, error: codeOf(j.error.code || 500), detail: pickMessage(j) });
        var ch = (j.choices && j.choices[0]) || {};
        if (j.ok === false) return done({ ok: false, error: j.error || 'exception', detail: j.msg || '' });
        var m = ch.message || {};
        text = (j.reply != null ? j.reply : m.content) || '';
        think = m.reasoning_content || '';
        if (!String(text).trim()) return done({ ok: false, error: 'empty_reply', detail: ch.finish_reason || '' });
        if (opt.onDelta) opt.onDelta(text, text);
        return done({ ok: true });
      });
    }, function (e) {
      if (aborted) return done({ ok: false, error: 'aborted' });
      return done({ ok: false, error: 'net', detail: String((e && e.message) || e || '') });
    });
  }

  function backup(withKeys) {
    var c = cfg();
    return {
      app: 'TST AI', v: 2, at: Date.now(),
      profiles: c.profiles.map(function (p) {
        var q = {};
        for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) q[k] = p[k];
        if (!withKeys) q.key = '';
        return q;
      }),
      activeId: c.activeId,
      sessions: sessions(),
      lib: promptLib()
    };
  }
  function restore(obj) {
    if (!obj || typeof obj !== 'object') return '备份文件不是有效的 JSON 对象';
    if (!obj.profiles && !obj.sessions) return '备份文件缺少 profiles 与 sessions 字段';
    var c = cfg();
    if (obj.profiles && obj.profiles.length) {
      var map = {}, merged = [];
      c.profiles.concat(obj.profiles).forEach(function (p) {
        if (!p || !p.id || map[p.id]) return;
        map[p.id] = 1;
        merged.push(p);
      });
      c.profiles = merged.slice(0, LIMIT.profiles);
      if (obj.activeId && map[obj.activeId]) c.activeId = obj.activeId;
      saveCfg(c);
    }
    if (obj.sessions && obj.sessions instanceof Array) {
      var have = {}, all = [];
      sessions().concat(obj.sessions).forEach(function (s) {
        if (!s || !s.id || have[s.id]) return;
        have[s.id] = 1;
        all.push(s);
      });
      saveSessions(sortSessions(all));
    }
    if (obj.lib && obj.lib instanceof Array) {
      var lib = promptLib();
      var seen = {};
      lib.forEach(function (x) { seen[x.id] = 1; });
      obj.lib.forEach(function (x) { if (x && x.id && !seen[x.id]) lib.push(x); });
      savePromptLib(lib);
    }
    return '';
  }

  function migrate() {
    var has = json(KEY.cfg, null);
    if (has) return;
    var oldP = json(OLD.profiles, []);
    var oldS = json(OLD.sessions, []);
    var oldL = json(OLD.prompts, []);
    if (!(oldP instanceof Array) || !oldP.length) return;
    var c = { activeId: ls(OLD.active) || '', profiles: [] };
    c.profiles = oldP.map(function (p) {
      var ps = presetOf(p.provider);
      return {
        id: p.id || uid(), name: p.name || '', provider: p.provider || 'custom',
        base: p.base || ps.base, key: p.key || '', model: p.model || '',
        ctx: p.ctx || ps.ctx, temp: p.temperature == null ? 1 : p.temperature,
        topP: 1, maxTokens: p.maxTokens || 1200, history: 24,
        system: p.system || '', stream: p.stream !== false
      };
    });
    if (!c.activeId) c.activeId = c.profiles[0].id;
    saveCfg(c);
    if (oldS instanceof Array && oldS.length) {
      saveSessions(oldS.map(function (s) {
        return {
          id: s.id || uid(), title: s.title || '', pinned: false,
          created: s.created || Date.now(), updated: s.updated || Date.now(),
          profileId: '', draft: '', tokens: { in: 0, out: 0 },
          messages: (s.messages || []).map(function (m) {
            return { id: uid(), role: m.role, content: m.content || '', think: m.think || '', at: m.at || Date.now() };
          })
        };
      }));
    }
    if (oldL instanceof Array && oldL.length) {
      savePromptLib(oldL.map(function (x) {
        return { id: x.id || uid(), group: '我的', name: x.name || '未命名', text: x.text || '' };
      }));
    }
  }
  migrate();

  window.TSTAI = {
    PRESETS: PRESETS, ERR: ERR, LIMIT: LIMIT,
    presetOf: presetOf, blankProfile: blankProfile,
    cfg: cfg, saveCfg: saveCfg, profileList: profileList, activeProfile: activeProfile, setActive: setActive,
    sessions: sessions, saveSessions: saveSessions, blankSession: blankSession,
    sortSessions: sortSessions, sessionTokens: sessionTokens,
    promptLib: promptLib, savePromptLib: savePromptLib, fillVars: fillVars,
    estimate: estimate, fmtTok: fmtTok, escHTML: escHTML, renderMD: renderMD,
    streamChat: streamChat, backup: backup, restore: restore, uid: uid, clamp: clamp
  };
})();