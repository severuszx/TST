/* AI 工作台：自带密钥的多会话对话页 */
(function () {
  'use strict';
  var TITLE = 'AI 工具 - The Slow Tide';
  var state = { sid: '', generating: false, stop: null, booted: false };

  function A() { return window.TSTAI; }
  function el(id) { return document.getElementById(id); }
  function toast(t) {
    if (typeof window.showToast === 'function') { window.showToast(t); return; }
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:52px;transform:translateX(-50%);background:rgba(24,37,34,.92);color:#fff;font-size:13px;padding:9px 16px;border-radius:8px;z-index:100000;max-width:80vw;line-height:1.6;';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
  function when(ts) {
    var d = new Date(ts || Date.now());
    function p(x) { return x < 10 ? '0' + x : '' + x; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  var CSS = ''
    + '#ai .ai-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px}'
    + '#ai .ai-top .ai-model{font-size:13px;color:var(--text-secondary);flex:1;min-width:160px;line-height:1.7}'
    + '#ai .ai-top .ai-model b{color:var(--text);font-weight:600}'
    + '#ai .ai-wrap{display:grid;grid-template-columns:236px 1fr;gap:14px;align-items:start}'
    + '#ai .ai-side{border:1px solid var(--border);border-radius:12px;background:var(--card);overflow:hidden}'
    + '#ai .ai-side h4{margin:0;padding:11px 13px;font-size:13px;color:var(--text-secondary);border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center}'
    + '#ai .ai-slist{max-height:340px;overflow:auto}'
    + '#ai .ai-sitem{padding:9px 13px;font-size:13px;line-height:1.5;cursor:pointer;border-bottom:1px solid var(--border);display:flex;gap:8px;align-items:flex-start}'
    + '#ai .ai-sitem:last-child{border-bottom:0}'
    + '#ai .ai-sitem.on{background:rgba(24,37,34,.06)}'
    + '#ai .ai-sitem span.t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#ai .ai-sitem span.d{font-size:11.5px;color:var(--text-secondary)}'
    + '#ai .ai-sitem button{border:0;background:none;color:var(--text-secondary);cursor:pointer;font-size:12px;padding:0 2px}'
    + '#ai .ai-main{border:1px solid var(--border);border-radius:12px;background:var(--card);display:flex;flex-direction:column;min-height:520px}'
    + '#ai .ai-msgs{flex:1;overflow:auto;padding:14px;max-height:58vh;min-height:300px}'
    + '#ai .ai-m{margin:0 0 16px}'
    + '#ai .ai-m .who{font-size:11.5px;color:var(--text-secondary);margin:0 0 5px;display:flex;gap:8px;align-items:center}'
    + '#ai .ai-m .who button{border:0;background:none;color:var(--text-secondary);cursor:pointer;font-size:11.5px;padding:0}'
    + '#ai .ai-m .bubble{font-size:14px;line-height:1.85;word-break:break-word}'
    + '#ai .ai-m.me .bubble{background:rgba(24,37,34,.05);border-radius:10px;padding:10px 12px}'
    + '#ai .ai-m .bubble p{margin:0 0 10px}'
    + '#ai .ai-m .bubble h3,#ai .ai-m .bubble h4,#ai .ai-m .bubble h5,#ai .ai-m .bubble h6{margin:14px 0 8px;font-size:15px}'
    + '#ai .ai-m .bubble ul,#ai .ai-m .bubble ol{margin:0 0 10px;padding-left:20px}'
    + '#ai .ai-m .bubble li{margin:3px 0}'
    + '#ai .ai-m .bubble code{background:rgba(24,37,34,.07);padding:1px 5px;border-radius:4px;font-size:13px}'
    + '#ai .ai-pre{position:relative;background:#101915;color:#d9e6dd;border-radius:10px;padding:12px 13px;overflow:auto;font-size:12.5px;line-height:1.7;margin:0 0 10px}'
    + '#ai .ai-pre code{background:none;color:inherit;padding:0}'
    + '#ai .ai-pre button{position:absolute;top:6px;right:6px;font-size:11px;padding:3px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#d9e6dd;cursor:pointer}'
    + '#ai .ai-m .think{font-size:12.5px;color:var(--text-secondary);border-left:2px solid var(--border);padding:2px 0 2px 10px;margin:0 0 8px;white-space:pre-wrap;max-height:160px;overflow:auto}'
    + '#ai .ai-m .fold{font-size:13px;color:var(--text-secondary);cursor:pointer;background:none;border:0;padding:0;text-decoration:underline}'
    + '#ai .ai-err{font-size:13px;line-height:1.8;color:#B23A2E}'
    + '#ai .ai-err button{margin-top:6px;font-size:12.5px;padding:4px 10px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer}'
    + '#ai .ai-compose{border-top:1px solid var(--border);padding:12px 14px}'
    + '#ai .ai-compose textarea{width:100%;box-sizing:border-box;min-height:76px;max-height:220px;resize:vertical;font:inherit;font-size:14px;line-height:1.7;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text)}'
    + '#ai .ai-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}'
    + '#ai .ai-actions .meta{font-size:12px;color:var(--text-secondary);flex:1;min-width:120px}'
    + '#ai .ai-actions .meta b{font-weight:600;color:var(--text)}'
    + '#ai .ai-empty{padding:22px 14px;font-size:13.5px;line-height:1.95;color:var(--text-secondary);text-align:left}'
    + '#ai .ai-empty b{color:var(--text)}'
    + '#ai .ai-quick{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}'
    + '#ai .ai-quick button{font:inherit;font-size:12.5px;padding:6px 12px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer}'
    + '#ai .ai-offline{font-size:13px;padding:9px 12px;border-radius:10px;background:#FBEFEC;color:#8E3B2C;margin:0 0 12px;line-height:1.7}'
    + '#ai .ai-mask{position:fixed;inset:0;background:rgba(16,25,21,.42);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '#ai .ai-modal{width:100%;max-width:560px;max-height:86vh;overflow:auto;background:var(--card);border-radius:14px;border:1px solid var(--border);padding:18px}'
    + '#ai .ai-modal h3{margin:0 0 4px;font-size:16px}'
    + '#ai .ai-modal .hint{font-size:12.5px;color:var(--text-secondary);line-height:1.8;margin:0 0 14px}'
    + '#ai .ai-field{margin:0 0 12px}'
    + '#ai .ai-field label{display:block;font-size:12.5px;color:var(--text-secondary);margin:0 0 5px}'
    + '#ai .ai-field input[type=text],#ai .ai-field input[type=password],#ai .ai-field select,#ai .ai-field textarea{width:100%;box-sizing:border-box;font:inherit;font-size:13.5px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--text)}'
    + '#ai .ai-field textarea{min-height:74px;resize:vertical;line-height:1.7}'
    + '#ai .ai-field input[type=range]{width:100%}'
    + '#ai .ai-row{display:flex;gap:10px;flex-wrap:wrap}'
    + '#ai .ai-row .ai-field{flex:1;min-width:150px}'
    + '#ai .ai-foot{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}'
    + '#ai .ai-foot .msg{font-size:12.5px;flex:1;min-width:140px;line-height:1.7}'
    + '#ai .ai-foot .msg.bad{color:#B23A2E}'
    + '#ai .ai-foot .msg.ok{color:#3F6F52}'
    + '@media(min-width:761px){#ai #aiSideBtn{display:none!important}}'
    + '@media(max-width:760px){#ai .ai-top .ai-model{flex-basis:100%}#ai .ai-wrap{grid-template-columns:1fr}#ai .ai-side{display:none;margin-bottom:12px}#ai .ai-side.open{display:block}#ai #aiSideBtn{display:inline-flex}}';

  function provName(p) {
    var a = A();
    for (var i = 0; i < a.PRESETS.length; i++) if (a.PRESETS[i].id === p.provider) return a.PRESETS[i].name;
    return '自定义';
  }

  function shell() {
    var sec = document.getElementById('ai');
    if (sec) return sec;
    sec = document.createElement('section');
    sec.id = 'ai';
    sec.className = 'page';
    sec.innerHTML = ''
      + '<style>' + CSS + '</style>'
      + '<div class="container">'
      + '<div class="section-title">AI 工具</div>'
      + '<div class="card" style="margin-bottom:14px"><p style="margin:0;font-size:13.5px;line-height:1.9;color:var(--text-secondary);">使用自己的 API Key 调用第三方模型，可多会话对话、按预设提示词处理文案与代码。密钥只保存在本机浏览器，请求经本站转发，不写入数据库与日志。</p></div>'
      + '<div id="aiOffline"></div>'
      + '<div class="ai-top"><div class="ai-model" id="aiModelLine"></div>'
      + '<button class="btn" type="button" id="aiCfgBtn">接口配置</button>'
      + '<button class="btn" type="button" id="aiPromptBtn">提示词库</button>'
      + '<button class="btn" type="button" id="aiSideBtn" style="display:none">会话</button></div>'
      + '<div class="ai-wrap">'
      + '<aside class="ai-side" id="aiSide"><h4>会话<button class="btn" type="button" id="aiNewBtn" style="font-size:12px;padding:3px 9px">新对话</button></h4><div class="ai-slist" id="aiSList"></div></aside>'
      + '<div class="ai-main"><div class="ai-msgs" id="aiMsgs"></div><div class="ai-compose" id="aiCompose"></div></div>'
      + '</div></div>';
    var anchor = document.getElementById('servers') || document.getElementById('event');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else document.body.appendChild(sec);

    sec.querySelector('#aiCfgBtn').addEventListener('click', function () { cfgModal(); });
    sec.querySelector('#aiPromptBtn').addEventListener('click', function () { promptModal(); });
    sec.querySelector('#aiNewBtn').addEventListener('click', function () { newSession(); });
    sec.querySelector('#aiSideBtn').addEventListener('click', function () { el('aiSide').classList.toggle('open'); });
    return sec;
  }

  function banner() {
    var box = el('aiOffline');
    if (!box) return;
    box.innerHTML = navigator.onLine ? '' : '<div class="ai-offline">当前设备处于离线状态，发送会失败。恢复网络后再发送，已输入的草稿保留在本页。</div>';
  }

  function ensureSession() {
    var a = A();
    var list = a.sessionList();
    if (!list.length) {
      var s = a.blankSession();
      a.saveSessions([s]);
      state.sid = s.id;
      return s;
    }
    var id = state.sid || a.sessionList()[0].id;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { state.sid = id; return list[i]; }
    state.sid = list[0].id;
    return list[0];
  }
  function current() {
    var a = A();
    var list = a.sessionList();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.sid) return list[i];
    return ensureSession();
  }
  function persist(s) {
    var a = A();
    var list = a.sessionList();
    var hit = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === s.id) { list[i] = s; hit = true; break; }
    }
    if (!hit) list.unshift(s);
    a.saveSessions(list);
  }
  function newSession() {
    var a = A();
    var s = a.blankSession();
    var list = a.sessionList();
    list.unshift(s);
    a.saveSessions(list);
    state.sid = s.id;
    render();
  }
  function dropSession(id) {
    var a = A();
    var list = a.sessionList().filter(function (x) { return x.id !== id; });
    a.saveSessions(list);
    if (state.sid === id) state.sid = list[0] ? list[0].id : '';
    render();
  }
  function renameSession(id) {
    var a = A();
    var list = a.sessionList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) continue;
      var n = window.prompt('会话名称', list[i].title || '');
      if (n == null) return;
      n = String(n).trim().slice(0, 40);
      if (!n) return;
      list[i].title = n;
      a.saveSessions(list);
      render();
      return;
    }
  }

  function renderModelLine() {
    var box = el('aiModelLine');
    if (!box) return;
    var p = A().activeProfile();
    if (!p || !p.key) {
      box.innerHTML = '尚未配置接口。填写 <b>API Key</b> 与 <b>模型</b> 后即可开始对话。';
      return;
    }
    box.innerHTML = (p.name || provName(p)) + ' · <b>' + A().escHTML(p.model || '未填模型') + '</b> · 温度 ' + (p.temperature == null ? 1 : p.temperature) + ' · 上限 ' + (p.maxTokens || 1200) + ' tokens';
  }

  function renderSessions() {
    var box = el('aiSList');
    if (!box) return;
    var list = A().sessionList();
    if (!list.length) {
      box.innerHTML = '<div class="ai-empty" style="padding:14px 13px">没有会话。点「新对话」开始。</div>';
      return;
    }
    box.innerHTML = list.map(function (s) {
      var last = s.messages && s.messages.length ? s.messages[s.messages.length - 1].content : '空会话';
      return '<div class="ai-sitem' + (s.id === state.sid ? ' on' : '') + '" data-sid="' + s.id + '">'
        + '<span class="t">' + A().escHTML(s.title || '新对话') + '<br><span class="d">' + when(s.updated) + ' · ' + A().escHTML(String(last).slice(0, 16)) + '</span></span>'
        + '<button type="button" data-act="rename" title="重命名">改</button>'
        + '<button type="button" data-act="del" title="删除">删</button>'
        + '</div>';
    }).join('');
    box.querySelectorAll('.ai-sitem').forEach(function (n) {
      n.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-act]');
        var id = n.getAttribute('data-sid');
        if (b) {
          e.stopPropagation();
          if (b.getAttribute('data-act') === 'del') {
            if (!window.confirm('删除该会话记录，无法恢复。')) return;
            dropSession(id);
          } else renameSession(id);
          return;
        }
        if (state.generating && state.stop) state.stop();
        state.sid = id;
        el('aiSide').classList.remove('open');
        render();
      });
    });
  }

  function renderComposer() {
    var box = el('aiCompose');
    if (!box) return;
    var p = A().activeProfile();
    var ready = !!(p && p.key && p.model);
    box.innerHTML = '<textarea id="aiInput" placeholder="' + (ready ? '输入内容，Ctrl+Enter 发送' : '先在「接口配置」填写 API Key 与模型') + '"' + (ready ? '' : ' disabled') + '></textarea>'
      + '<div class="ai-actions">'
      + '<button class="btn btn-primary" type="button" id="aiSend">' + (state.generating ? '生成中…' : '发送') + '</button>'
      + (state.generating ? '<button class="btn" type="button" id="aiStop">停止</button>' : '')
      + '<span class="meta" id="aiCount">0 字</span>'
      + '<button class="btn" type="button" id="aiExport">导出 Markdown</button>'
      + '<button class="btn" type="button" id="aiClearCtx">清空上下文</button>'
      + '</div>';
    var ta = el('aiInput');
    var cnt = el('aiCount');
    function up() {
      var v = ta.value || '';
      cnt.innerHTML = v.length + ' 字 · 约 <b>' + A().estimate(v) + '</b> tokens';
    }
    ta.addEventListener('input', up);
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); }
    });
    up();
    el('aiSend').addEventListener('click', send);
    if (el('aiStop')) el('aiStop').addEventListener('click', function () { if (state.stop) state.stop(); });
    el('aiExport').addEventListener('click', exportMD);
    el('aiClearCtx').addEventListener('click', function () {
      var s = current();
      s.messages = [];
      s.updated = Date.now();
      persist(s);
      render();
      toast('上下文已清空，会话记录保留');
    });
    if (!ready) {
      var q = document.createElement('div');
      q.className = 'ai-quick';
      q.innerHTML = '<button type="button" id="aiGoCfg">填写接口配置</button>';
      box.appendChild(q);
      el('aiGoCfg').addEventListener('click', function () { cfgModal(); });
    }
  }

  function msgHTML(m, idx) {
    var a = A();
    var fold = (m.content || '').length > 1500 && !m.expanded;
    var body = fold ? a.renderMD((m.content || '').slice(0, 1500)) + '<p>…</p>' : a.renderMD(m.content || '');
    return '<div class="ai-m ' + (m.role === 'user' ? 'me' : 'them') + '" data-idx="' + idx + '">'
      + '<div class="who">' + (m.role === 'user' ? '我' : '助手') + (m.pending ? ' · 生成中' : '') + ' · ' + when(m.at)
      + (m.role === 'assistant' && !m.pending ? '<button type="button" data-act="copy">复制</button><button type="button" data-act="regen">重新生成</button>' : '')
      + '</div>'
      + (m.think ? '<div class="think">' + a.escHTML(m.think.slice(-1200)) + '</div>' : '')
      + '<div class="bubble">' + body + (fold ? '<button class="fold" type="button" data-act="fold">展开全文（共 ' + (m.content || '').length + ' 字）</button>' : '') + '</div>'
      + (m.error ? '<div class="ai-err">' + a.escHTML(m.error) + '<br><button type="button" data-act="retry">重试这一条</button></div>' : '')
      + '</div>';
  }

  function renderMessages() {
    var box = el('aiMsgs');
    if (!box) return;
    var p = A().activeProfile();
    if (!p || !p.key || !p.model) {
      box.innerHTML = '<div class="ai-empty"><b>三步开始使用</b><br>1. 点右上角「接口配置」，选择服务商（DeepSeek、OpenAI、通义、智谱、OpenRouter 或自定义 OpenAI 兼容地址）。<br>2. 填入该服务商的 API Key 与模型名称，保存并启用。<br>3. 回到本页输入内容发送。密钥保存在本机浏览器，换电脑需要重填。<br><br>没有密钥时页面不会发送任何请求。</div>';
      return;
    }
    var s = current();
    if (!s || !s.messages || !s.messages.length) {
      box.innerHTML = '<div class="ai-empty"><b>新对话</b><br>可以直接提问，也可以从提示词库选一条模板填进来再改。'
        + '<div class="ai-quick">' + A().promptLib().slice(0, 4).map(function (x, i) {
          return '<button type="button" data-p="' + i + '">' + A().escHTML(x.name) + '</button>';
        }).join('') + '</div></div>';
      box.querySelectorAll('button[data-p]').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = Number(b.getAttribute('data-p'));
          var lib = A().promptLib();
          var ta = el('aiInput');
          if (ta && lib[idx]) { ta.value = lib[idx].text; ta.focus(); ta.dispatchEvent(new Event('input')); }
        });
      });
      return;
    }
    box.innerHTML = s.messages.map(msgHTML).join('');
    box.querySelectorAll('.ai-m').forEach(function (n) {
      var idx = Number(n.getAttribute('data-idx'));
      n.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        var s2 = current();
        var m = s2.messages[idx];
        if (!m) return;
        if (act === 'copy') {
          var t = m.content || '';
          if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('已复制'); }, function () { toast('复制失败，请手动选中'); });
          else toast('当前浏览器不支持一键复制');
        }
        if (act === 'fold') { m.expanded = true; persist(s2); renderMessages(); }
        if (act === 'retry') {
          s2.messages = s2.messages.slice(0, idx);
          persist(s2);
          render();
          run();
        }
        if (act === 'regen') {
          s2.messages = s2.messages.slice(0, idx);
          persist(s2);
          render();
          run();
        }
      });
    });
    box.querySelectorAll('.ai-pre').forEach(function (pre) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = '复制';
      b.addEventListener('click', function () {
        var code = pre.querySelector('code');
        var t = code ? code.textContent : '';
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('代码已复制'); }, function () { toast('复制失败，请手动选中'); });
        else toast('当前浏览器不支持一键复制');
      });
      pre.appendChild(b);
    });
    box.scrollTop = box.scrollHeight;
  }

  function exportMD() {
    var s = current();
    if (!s || !s.messages.length) { toast('当前会话没有内容'); return; }
    var p = A().activeProfile();
    var head = '# ' + (s.title || '对话') + '\n\n模型：' + ((p && p.model) || '未知') + '\n导出时间：' + when(Date.now()) + '\n\n';
    var body = s.messages.map(function (m) {
      return '## ' + (m.role === 'user' ? '我' : '助手') + '\n\n' + (m.content || '') + '\n';
    }).join('\n');
    var blob = new Blob([head + body], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (s.title || '对话').replace(/[\\/:*?"<>|]/g, '') + '.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
  }

  function send() {
    var ta = el('aiInput');
    if (!ta) return;
    if (state.generating) { toast('正在生成，等本次结束或点「停止」'); return; }
    var v = (ta.value || '').trim();
    if (!v) { toast('先输入内容'); return; }
    var p = A().activeProfile();
    if (!p || !p.key || !p.model) { cfgModal(); return; }
    var s = current();
    s.messages.push({ role: 'user', content: v, at: Date.now() });
    if (!s.messages.filter(function (m) { return m.role === 'user'; }).length || s.title === '新对话') {
      s.title = v.replace(/\s+/g, ' ').slice(0, 22);
    }
    s.updated = Date.now();
    persist(s);
    ta.value = '';
    render();
    run();
  }

  function run() {
    var p = A().activeProfile();
    var s = current();
    var msgs = s.messages.filter(function (m) { return !m.pending && !m.error && m.content; }).map(function (m) {
      return { role: m.role, content: m.content };
    });
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return;

    var holder = { role: 'assistant', content: '', at: Date.now(), pending: true };
    s.messages.push(holder);
    persist(s);
    state.generating = true;
    render();

    var box = el('aiMsgs');
    var idx = s.messages.length - 1;
    var last = Date.now();
    function paint(force) {
      var now = Date.now();
      if (!force && now - last < 90) return;
      last = now;
      var node = box.querySelector('.ai-m[data-idx="' + idx + '"] .bubble');
      if (node) {
        node.innerHTML = A().renderMD(holder.content) + '<span style="opacity:.5">▍</span>';
        box.scrollTop = box.scrollHeight;
      }
      var th = box.querySelector('.ai-m[data-idx="' + idx + '"] .think');
      if (th && holder.think) th.textContent = holder.think.slice(-1200);
    }

    A().streamChat({
      profile: p,
      messages: msgs,
      maxTokens: p.maxTokens,
      system: p.system,
      onAbort: function (fn) { state.stop = fn; },
      onDelta: function (t) { holder.content = t; paint(); },
      onThink: function (t) { holder.think = t; paint(); }
    }).then(function (res) {
      state.generating = false;
      state.stop = null;
      var s2 = current();
      var cur = s2.messages[idx] || holder;
      if (res && res.error) {
        var map = A().ERR;
        var detail = (res.detail ? '：' + res.detail : '');
        cur.content = cur.content || '';
        cur.error = (map[res.error] || '调用失败') + detail + '。核对接口配置后重试。';
        cur.pending = false;
      } else {
        cur.content = (res && res.text) || cur.content;
        cur.think = (res && res.think) || cur.think;
        cur.pending = false;
        cur.error = '';
      }
      cur.at = cur.at || Date.now();
      s2.updated = Date.now();
      persist(s2);
      render();
    });
  }

  function render() {
    renderModelLine();
    renderSessions();
    renderMessages();
    renderComposer();
    banner();
  }

  function cfgModal() {
    var a = A();
    if (el('aiMask')) return;
    var list = a.profileList();
    var cur = a.activeProfile() || { id: a.uid(), name: '', provider: 'deepseek', base: 'https://api.deepseek.com/v1', model: 'deepseek-chat', key: '', temperature: 1, maxTokens: 1200, system: '' };
    var editing = cur.id;

    var mask = document.createElement('div');
    mask.className = 'ai-mask';
    mask.id = 'aiMask';

    function presetOptions(sel) {
      return a.PRESETS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sel ? ' selected' : '') + '>' + x.name + '</option>'; }).join('');
    }
    function profileOptions() {
      if (!list.length) return '<option value="">新配置（尚未保存）</option>';
      return list.map(function (x) { return '<option value="' + x.id + '"' + (x.id === editing ? ' selected' : '') + '>' + a.escHTML(x.name || ('未命名 · ' + (x.model || '无模型'))) + '</option>'; }).join('');
    }

    mask.innerHTML = '<div class="ai-modal">'
      + '<h3>接口配置</h3>'
      + '<p class="hint">支持任何 OpenAI 兼容接口。密钥保存在本机浏览器 localStorage，页面不向服务器保存密钥；换浏览器或清理站点数据后需要重填。</p>'
      + '<div class="ai-field"><label>配置档</label><div class="ai-row"><select id="cfgPick" style="flex:1">' + profileOptions() + '</select>'
      + '<button class="btn" type="button" id="cfgNew" style="padding:8px 12px">新建</button>'
      + '<button class="btn" type="button" id="cfgDel" style="padding:8px 12px">删除</button></div></div>'
      + '<div class="ai-row"><div class="ai-field"><label>名称</label><input type="text" id="cfgName" placeholder="例如：工作用 DeepSeek"></div>'
      + '<div class="ai-field"><label>服务商</label><select id="cfgProv">' + presetOptions(cur.provider || 'deepseek') + '</select></div></div>'
      + '<div class="ai-field"><label>接口地址</label><input type="text" id="cfgBase" placeholder="https://api.deepseek.com/v1"></div>'
      + '<div class="ai-field"><label>API Key</label><div class="ai-row"><input type="password" id="cfgKey" placeholder="sk-..." style="flex:1"><button class="btn" type="button" id="cfgEye" style="padding:8px 12px">显示</button></div></div>'
      + '<div class="ai-field"><label>模型</label><input type="text" id="cfgModel" list="cfgModels" placeholder="deepseek-chat"><datalist id="cfgModels"></datalist></div>'
      + '<div class="ai-row"><div class="ai-field"><label>温度 <span id="cfgTempV">1</span></label><input type="range" id="cfgTemp" min="0" max="2" step="0.1" value="1"></div>'
      + '<div class="ai-field"><label>单次上限 tokens</label><input type="text" id="cfgMax" value="1200"></div></div>'
      + '<div class="ai-field"><label>系统提示词（可选，作用于该配置档的全部会话）</label><textarea id="cfgSys" placeholder="例如：回答只给结论与参数，不写客套与解释。"></textarea></div>'
      + '<div class="ai-foot"><span class="msg" id="cfgMsg"></span><button class="btn" type="button" id="cfgTest">测试连接</button><button class="btn" type="button" id="cfgClose">关闭</button><button class="btn btn-primary" type="button" id="cfgSave">保存并启用</button></div>'
      + '</div>';
    (document.getElementById('ai') || document.body).appendChild(mask);

    function fill(p) {
      editing = p.id;
      el('cfgPick').innerHTML = profileOptions();
      el('cfgPick').value = p.id;
      if (el('cfgPick').selectedIndex < 0) el('cfgPick').selectedIndex = 0;
      el('cfgName').value = p.name || '';
      el('cfgProv').value = p.provider || 'custom';
      el('cfgBase').value = p.base || '';
      el('cfgKey').value = p.key || '';
      el('cfgModel').value = p.model || '';
      el('cfgTemp').value = p.temperature == null ? 1 : p.temperature;
      el('cfgTempV').textContent = el('cfgTemp').value;
      el('cfgMax').value = p.maxTokens || 1200;
      el('cfgSys').value = p.system || '';
      fillModels(p.provider, p.model);
    }
    function fillModels(prov, keep) {
      var dl = el('cfgModels');
      var preset = null;
      for (var i = 0; i < a.PRESETS.length; i++) if (a.PRESETS[i].id === prov) preset = a.PRESETS[i];
      dl.innerHTML = ((preset && preset.models) || []).map(function (m) { return '<option value="' + m + '">'; }).join('');
      if (keep != null && !el('cfgModel').value) el('cfgModel').value = keep;
    }

    fill(cur);

    el('cfgProv').addEventListener('change', function () {
      var id = this.value;
      var preset = null;
      for (var i = 0; i < a.PRESETS.length; i++) if (a.PRESETS[i].id === id) preset = a.PRESETS[i];
      if (preset && preset.base) el('cfgBase').value = preset.base;
      fillModels(id);
      if (preset && preset.models && preset.models.length) el('cfgModel').value = preset.models[0];
    });
    el('cfgTemp').addEventListener('input', function () { el('cfgTempV').textContent = this.value; });
    el('cfgEye').addEventListener('click', function () {
      var k = el('cfgKey');
      var show = k.type === 'password';
      k.type = show ? 'text' : 'password';
      this.textContent = show ? '隐藏' : '显示';
    });
    el('cfgPick').addEventListener('change', function () {
      var id = this.value;
      var hit = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) hit = list[i];
      if (hit) fill(hit);
    });
    el('cfgNew').addEventListener('click', function () {
      fill({ id: a.uid(), name: '', provider: 'deepseek', base: 'https://api.deepseek.com/v1', model: 'deepseek-chat', key: '', temperature: 1, maxTokens: 1200, system: '' });
      el('cfgMsg').textContent = '新建配置，填写后保存';
      el('cfgMsg').className = 'msg';
    });
    el('cfgDel').addEventListener('click', function () {
      if (list.length <= 1) { el('cfgMsg').textContent = '至少保留一个配置档'; el('cfgMsg').className = 'msg bad'; return; }
      if (!window.confirm('删除该配置档，保存的密钥会一并清除。')) return;
      var next = list.filter(function (x) { return x.id !== editing; });
      a.saveProfiles(next);
      list = next;
      a.setActiveId(next[0].id);
      fill(next[0]);
      render();
      el('cfgMsg').textContent = '已删除';
      el('cfgMsg').className = 'msg ok';
    });
    el('cfgClose').addEventListener('click', function () { mask.remove(); });

    function collect() {
      return {
        id: editing,
        name: el('cfgName').value.trim() || (el('cfgProv').selectedOptions[0] || {}).text || '未命名',
        provider: el('cfgProv').value,
        base: el('cfgBase').value.trim(),
        key: el('cfgKey').value.trim(),
        model: el('cfgModel').value.trim(),
        temperature: Number(el('cfgTemp').value || 1),
        maxTokens: Math.max(64, Math.min(8000, Number(el('cfgMax').value || 1200))),
        system: el('cfgSys').value.slice(0, 4000)
      };
    }
    function validate(p) {
      if (!/^https:\/\//i.test(p.base)) return '接口地址必须以 https:// 开头';
      if (!p.key) return '未填写 API Key';
      if (!p.model) return '未填写模型名称';
      return '';
    }

    el('cfgSave').addEventListener('click', function () {
      var p = collect();
      var bad = validate(p);
      if (bad) { el('cfgMsg').textContent = bad; el('cfgMsg').className = 'msg bad'; return; }
      var arr = a.profileList();
      var hit = false;
      for (var i = 0; i < arr.length; i++) if (arr[i].id === p.id) { arr[i] = p; hit = true; }
      if (!hit) arr.unshift(p);
      a.saveProfiles(arr);
      a.setActiveId(p.id);
      list = a.profileList();
      el('cfgMsg').textContent = '已保存并启用';
      el('cfgMsg').className = 'msg ok';
      render();
      setTimeout(function () { mask.remove(); }, 500);
    });

    el('cfgTest').addEventListener('click', function () {
      var p = collect();
      var bad = validate(p);
      if (bad) { el('cfgMsg').textContent = bad; el('cfgMsg').className = 'msg bad'; return; }
      el('cfgMsg').textContent = '正在请求模型…';
      el('cfgMsg').className = 'msg';
      a.streamChat({
        profile: p,
        maxTokens: 32,
        system: '',
        messages: [{ role: 'user', content: '回复两个字：可用' }]
      }).then(function (res) {
        if (res && res.error) {
          el('cfgMsg').textContent = (a.ERR[res.error] || res.error) + (res.detail ? '：' + res.detail : '');
          el('cfgMsg').className = 'msg bad';
        } else {
          el('cfgMsg').textContent = '连接成功：' + String((res && res.text) || '').slice(0, 40);
          el('cfgMsg').className = 'msg ok';
        }
      });
    });
  }

  function promptModal() {
    var a = A();
    if (el('aiPMask')) return;
    var lib = a.promptLib();
    var mask = document.createElement('div');
    mask.className = 'ai-mask';
    mask.id = 'aiPMask';
    mask.innerHTML = '<div class="ai-modal"><h3>提示词库</h3><p class="hint">点条目填入输入框，可自行增删改。内容保存在本机浏览器。</p>'
      + '<div id="pmList"></div>'
      + '<div class="ai-field" style="margin-top:12px"><label>新增提示词</label><input type="text" id="pmName" placeholder="名称"><textarea id="pmText" style="margin-top:8px" placeholder="提示词正文"></textarea></div>'
      + '<div class="ai-foot"><span class="msg" id="pmMsg"></span><button class="btn" type="button" id="pmAdd">添加</button><button class="btn" type="button" id="pmClose">关闭</button></div></div>';
    (document.getElementById('ai') || document.body).appendChild(mask);

    function paint() {
      var box = el('pmList');
      box.innerHTML = lib.map(function (x, i) {
        return '<div class="ai-sitem" style="border:1px solid var(--border);border-radius:10px;margin-bottom:8px">'
          + '<span class="t">' + a.escHTML(x.name) + '<br><span class="d">' + a.escHTML(x.text.slice(0, 40)) + '…</span></span>'
          + '<button type="button" data-i="' + i + '" data-act="use">用</button>'
          + '<button type="button" data-i="' + i + '" data-act="del">删</button></div>';
      }).join('');
      box.querySelectorAll('button[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Number(b.getAttribute('data-i'));
          if (b.getAttribute('data-act') === 'del') {
            lib.splice(i, 1);
            a.savePromptLib(lib);
            paint();
            return;
          }
          var ta = el('aiInput');
          if (ta) {
            ta.value = lib[i].text;
            ta.focus();
            ta.dispatchEvent(new Event('input'));
            el('aiPMask').remove();
            toast('已填入输入框');
          } else {
            el('pmMsg').textContent = '先完成接口配置，输入框才会出现';
          }
        });
      });
    }
    paint();
    el('pmAdd').addEventListener('click', function () {
      var n = el('pmName').value.trim();
      var t = el('pmText').value.trim();
      if (!n || !t) { el('pmMsg').textContent = '名称与正文都要填写'; el('pmMsg').className = 'msg bad'; return; }
      lib.push({ id: a.uid(), name: n.slice(0, 20), text: t.slice(0, 2000) });
      a.savePromptLib(lib);
      el('pmName').value = '';
      el('pmText').value = '';
      el('pmMsg').textContent = '已添加';
      el('pmMsg').className = 'msg ok';
      paint();
    });
    el('pmClose').addEventListener('click', function () { mask.remove(); });
  }

  function navBtn() {
    var b = document.createElement('button');
    b.className = 'nav-link';
    b.type = 'button';
    b.setAttribute('data-nav', 'ai');
    b.textContent = 'AI 工具';
    b.addEventListener('click', function () {
      var d = document.getElementById('tstDrawer');
      if (d) d.classList.remove('open');
      var md = document.getElementById('mobileDrawer');
      if (md) md.classList.remove('open');
      if (typeof window.switchPage === 'function') window.switchPage('ai');
    });
    return b;
  }

  function nav() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('[data-nav="ai"]')) {
      var t = mm.querySelector('[data-nav="tools"]');
      var b = navBtn();
      if (t && t.parentNode === mm) mm.insertBefore(b, t.nextSibling);
      else mm.appendChild(b);
    }
    var dr = document.querySelector('#tstDrawer .list');
    if (dr && !dr.querySelector('[data-nav="ai"]')) dr.appendChild(navBtn());
    var md = document.querySelector('#mobileDrawer .drawer-list');
    if (md && !md.querySelector('[data-nav="ai"]')) md.appendChild(navBtn());
  }

  function wrap() {
    if (window.__aiWrapped) return;
    var orig = window.switchPage;
    if (typeof orig !== 'function') return;
    window.__aiWrapped = true;
    window.switchPage = function (pid) {
      var r = orig.apply(this, arguments);
      var sec = document.getElementById('ai');
      if (sec) {
        if (pid === 'ai') {
          sec.classList.add('active');
          document.title = TITLE;
          window.scrollTo({ top: 0, behavior: 'auto' });
          ensureSession();
          render();
        } else {
          sec.classList.remove('active');
        }
      }
      document.querySelectorAll('[data-nav="ai"]').forEach(function (nb) { nb.classList.toggle('active', pid === 'ai'); });
      return r;
    };
  }

  function search() {
    if (window.__aiSearchHooked) return;
    var orig = window.searchUnits;
    if (typeof orig !== 'function') return;
    window.__aiSearchHooked = true;
    window.searchUnits = function () {
      var units = orig.apply(this, arguments) || [];
      units.push({ page: 'ai', text: 'AI 工具 对话 大模型 自定义 API Key DeepSeek OpenAI Kimi 通义 智谱 OpenRouter 提示词 多会话 导出', kind: 'AI 工具' });
      return units;
    };
  }

  function deepLink() {
    var h = (location.hash || '').replace(/^#/, '');
    var q = '';
    try { q = new URLSearchParams(location.search).get('p') || ''; } catch (e) {}
    if (h === 'ai' || q === 'ai') {
      if (typeof window.switchPage === 'function') window.switchPage('ai');
    }
  }

  function boot() {
    try {
      shell();
      nav();
      wrap();
      search();
      banner();
      var side = el('aiSideBtn');
      if (side) side.style.display = '';
      window.addEventListener('online', banner);
      window.addEventListener('offline', banner);
      deepLink();
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { boot(); nav(); });
  document.addEventListener('click', function () { setTimeout(nav, 400); }, true);
})();
