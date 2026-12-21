/* AI 工作台核心：配置档、会话存储、流式调用、Markdown 渲染 */
(function () {
  'use strict';

  var K_PROFILE = 'tst_ai_profiles_v1';
  var K_ACTIVE = 'tst_ai_active_v1';
  var K_SESSION = 'tst_ai_sessions_v1';
  var K_PROMPT = 'tst_ai_prompts_v1';

  var PRESETS = [
    { id: 'deepseek', name: 'DeepSeek', base: 'https://api.deepseek.com/v1', models: ['deepseek-chat', 'deepseek-reasoner'] },
    { id: 'openai', name: 'OpenAI', base: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'] },
    { id: 'moonshot', name: 'Moonshot', base: 'https://api.moonshot.cn/v1', models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'kimi-k2-0905-preview'] },
    { id: 'ark', name: '火山方舟', base: 'https://ark.cn-beijing.volces.com/api/v3', models: [] },
    { id: 'dashscope', name: '通义千问', base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-plus', 'qwen-max', 'qwen-turbo'] },
    { id: 'zhipu', name: '智谱', base: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-plus', 'glm-4-flash'] },
    { id: 'openrouter', name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', models: [] },
    { id: 'custom', name: '自定义', base: '', models: [] }
  ];

  var ERR = {
    no_key: '未填写 API Key',
    bad_base: '接口地址必须是 https 公网地址',
    no_model: '未填写模型名称',
    bad_key: '密钥无效或没有该模型的权限',
    quota: '账户额度不足',
    bad_model: '模型名称不存在，检查大小写与接入点',
    rate: '请求过于频繁，稍后重试',
    net: '接口地址不可达，检查网络与地址',
    upstream: '上游服务异常',
    empty_reply: '模型没有返回正文',
    timeout: '等待超过时限，已中止'
  };

  function read(k, d) {
    try {
      var s = localStorage.getItem(k);
      return s ? JSON.parse(s) : d;
    } catch (e) { return d; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function profileList() {
    var list = read(K_PROFILE, []);
    if (!Array.isArray(list)) list = [];
    return list;
  }
  function saveProfiles(list) {
    write(K_PROFILE, list.slice(0, 12));
  }
  function activeId() {
    return read(K_ACTIVE, '') || '';
  }
  function setActiveId(id) {
    write(K_ACTIVE, id || '');
  }
  function activeProfile() {
    var list = profileList();
    var id = activeId();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || null;
  }

  function sessionList() {
    var list = read(K_SESSION, []);
    return Array.isArray(list) ? list : [];
  }
  function saveSessions(list) {
    write(K_SESSION, list.slice(0, 60));
  }
  function blankSession() {
    return { id: uid(), title: '新对话', created: Date.now(), updated: Date.now(), messages: [] };
  }

  function promptLib() {
    var list = read(K_PROMPT, null);
    if (Array.isArray(list) && list.length) return list;
    return [
      { id: 'p1', name: '改写公告', text: '把下面这段内容改写成服务器公告：只保留时间、影响范围、后续动作，去掉解释与客套，不用问句。' },
      { id: 'p2', name: '校对文案', text: '逐句检查下面的文案：删掉口语化表达与解释型废话，把结论和参数放前面，保持书面陈述。输出修改后的全文，再列出改动的句子。' },
      { id: 'p3', name: '排查报错', text: '下面是一段报错与相关代码。先给出最可能的原因，再给出验证步骤，最后给出修复代码。不确定的地方标注为推断。' },
      { id: 'p4', name: '写代码', text: '按下面的需求写代码。只输出可运行代码与必要的安装命令，不加解释性注释。' },
      { id: 'p5', name: '长文摘要', text: '把下面的内容压缩到 200 字以内：保留数字、时间、结论，去掉背景铺垫。' },
      { id: 'p6', name: '翻译', text: '把下面的中文翻译成英文，保持技术术语原样，语序按英文习惯调整，不添加解释。' }
    ];
  }
  function savePromptLib(list) {
    write(K_PROMPT, list.slice(0, 40));
  }

  function estimate(text) {
    var s = String(text || '');
    var cjk = (s.match(/[\u4e00-\u9fa5]/g) || []).length;
    var rest = s.length - cjk;
    return Math.round(cjk * 1.05 + rest / 3.6);
  }

  function escHTML(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function inline(s) {
    var t = escHTML(s);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    t = t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');
    return t;
  }

  function renderMD(src) {
    var text = String(src || '').replace(/\r\n/g, '\n');
    var blocks = [];
    text = text.replace(/```([a-zA-Z0-9#+-]*)\n([\s\S]*?)```/g, function (m, lang, code) {
      blocks.push({ lang: lang || 'text', code: code.replace(/\n$/, '') });
      return '\u0000B' + (blocks.length - 1) + '\u0000';
    });
    var lines = text.split('\n');
    var out = [];
    var list = null;
    function closeList() {
      if (list) { out.push('</' + list + '>'); list = null; }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var m = /^\u0000B(\d+)\u0000$/.exec(line.trim());
      if (m) { closeList(); out.push('<pre class="ai-pre" data-code="' + m[1] + '"><code>' + escHTML(blocks[Number(m[1])].code) + '</code></pre>'); continue; }
      if (!line.trim()) { closeList(); continue; }
      var h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) { closeList(); out.push('<h' + (h[1].length + 2) + '>' + inline(h[2]) + '</h' + (h[1].length + 2) + '>'); continue; }
      if (/^>\s?/.test(line)) { closeList(); out.push('<blockquote>' + inline(line.replace(/^>\s?/, '')) + '</blockquote>'); continue; }
      if (/^(-{3,}|\*{3,})$/.test(line.trim())) { closeList(); out.push('<hr>'); continue; }
      var ul = /^\s*[-*]\s+(.*)$/.exec(line);
      if (ul) {
        if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul'; }
        out.push('<li>' + inline(ul[1]) + '</li>');
        continue;
      }
      var ol = /^\s*(\d+)[.、)]\s+(.*)$/.exec(line);
      if (ol) {
        if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol'; }
        out.push('<li>' + inline(ol[2]) + '</li>');
        continue;
      }
      closeList();
      out.push('<p>' + inline(line) + '</p>');
    }
    closeList();
    return out.join('');
  }

  function streamChat(opt) {
    var p = opt.profile || {};
    var body = {
      key: p.key,
      base: p.base,
      model: opt.model || p.model,
      temperature: p.temperature,
      max_tokens: opt.maxTokens || p.maxTokens,
      system: opt.system || p.system,
      stream: true,
      messages: opt.messages || []
    };
    var ctl = new AbortController();
    var timer = null;
    if (opt.onAbort) opt.onAbort(function () { try { ctl.abort(); } catch (e) {} });
    timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 150000);

    return fetch('/api/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl.signal
    }).then(function (r) {
      var ct = (r.headers.get('content-type') || '').toLowerCase();
      if (ct.indexOf('event-stream') < 0) {
        return r.json().then(function (d) {
          clearTimeout(timer);
          if (d && d.ok) {
            return { done: true, text: d.reply || '', usage: d.usage || null };
          }
          return { done: true, error: (d && d.error) || 'upstream', detail: (d && d.msg) || '' };
        });
      }
      var reader = r.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      var text = '';
      var think = '';

      function feed(chunk) {
        buf += chunk;
        var idx;
        while ((idx = buf.indexOf('\n')) >= 0) {
          var line = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (!line || line.indexOf('data:') !== 0) continue;
          var data = line.slice(5).trim();
          if (!data || data === '[DONE]') continue;
          var j = null;
          try { j = JSON.parse(data); } catch (e) { continue; }
          var ch = j.choices && j.choices[0];
          var d = ch && ch.delta;
          if (d && d.reasoning_content) { think += d.reasoning_content; if (opt.onThink) opt.onThink(think); }
          if (d && typeof d.content === 'string' && d.content) { text += d.content; if (opt.onDelta) opt.onDelta(text); }
        }
      }

      function pump() {
        return reader.read().then(function (res) {
          if (res.done) {
            clearTimeout(timer);
            return { done: true, text: text, think: think, usage: null };
          }
          feed(dec.decode(res.value, { stream: true }));
          return pump();
        });
      }
      return pump();
    }).catch(function (e) {
      clearTimeout(timer);
      var aborted = e && (e.name === 'AbortError');
      return { done: true, error: aborted ? 'timeout' : 'net', detail: aborted ? '' : String((e && e.message) || e).slice(0, 120) };
    });
  }

  window.TSTAI = {
    PRESETS: PRESETS,
    ERR: ERR,
    uid: uid,
    profileList: profileList,
    saveProfiles: saveProfiles,
    activeId: activeId,
    setActiveId: setActiveId,
    activeProfile: activeProfile,
    sessionList: sessionList,
    saveSessions: saveSessions,
    blankSession: blankSession,
    promptLib: promptLib,
    savePromptLib: savePromptLib,
    estimate: estimate,
    renderMD: renderMD,
    escHTML: escHTML,
    streamChat: streamChat
  };
})();