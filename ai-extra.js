/* TST AI 工具 · 扩展层
 * 附件文本注入、费用估算、快捷键说明、拖拽投递。
 * 依赖 ai-core.js（window.TSTAI）与 ai-page.js（window.TSTAI_PAGE）。
 */
(function () {
  'use strict';
  var LIMIT = 200 * 1024;
  var ACCEPT = '.txt,.md,.markdown,.json,.csv,.log,.yml,.yaml,.ini,.xml,.js,.ts,.py,.java,.html,.css,.sql,.sh,.conf';
  var PRICE = [
    { m: 'deepseek-chat', in: 2, out: 8 },
    { m: 'deepseek-reasoner', in: 4, out: 16 },
    { m: 'gpt-4o-mini', in: 1.1, out: 4.4 },
    { m: 'gpt-4o', in: 18, out: 72 },
    { m: 'gpt-4.1', in: 14, out: 56 },
    { m: 'o4-mini', in: 8, out: 32 },
    { m: 'moonshot-v1-8k', in: 12, out: 12 },
    { m: 'moonshot-v1-32k', in: 24, out: 24 },
    { m: 'kimi-k2', in: 4, out: 16 },
    { m: 'doubao', in: 0.8, out: 2 },
    { m: 'qwen-plus', in: 0.8, out: 2 },
    { m: 'qwen-max', in: 2.4, out: 9.6 },
    { m: 'glm-4-plus', in: 5, out: 5 },
    { m: 'glm-4-air', in: 0.5, out: 0.5 }
  ];

  function $(id) { return document.getElementById(id); }
  function A() { return window.TSTAI; }
  function toast(t) {
    if (window.TSTAI_PAGE && window.TSTAI_PAGE.toast) window.TSTAI_PAGE.toast(t);
    else if (typeof window.showToast === 'function') window.showToast(t);
  }

  function priceOf(model) {
    var m = String(model || '').toLowerCase();
    for (var i = 0; i < PRICE.length; i++) if (m.indexOf(PRICE[i].m) === 0) return PRICE[i];
    return null;
  }

  function costText() {
    var a = A();
    if (!a || !window.TSTAI_PAGE) return '';
    var p = a.activeProfile();
    if (!p) return '';
    var pr = priceOf(p.model);
    if (!pr) return '';
    var s = window.TSTAI_PAGE.current();
    if (!s) return '';
    var inTok = 0;
    var outTok = 0;
    (s.messages || []).forEach(function (m) {
      var t = a.estimate(m.content || '');
      if (m.role === 'user') inTok += t;
      else outTok += t;
    });
    inTok += a.estimate(p.system || '');
    var cost = inTok / 1e6 * pr.in + outTok / 1e6 * pr.out;
    if (!cost) return '';
    return '≈' + (cost < 0.01 ? cost.toFixed(4) : cost.toFixed(2)) + ' 元';
  }

  function paintCost() {
    var bar = document.querySelector('#ai .ai-ctx');
    if (!bar) return;
    var chip = bar.querySelector('.ai-cost');
    var txt = costText();
    if (!txt) { if (chip) chip.remove(); return; }
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'ai-cost';
      bar.appendChild(chip);
    }
    chip.textContent = txt;
    chip.title = '按公开单价估算，实际以服务商账单为准';
  }

  function sizeText(n) {
    return n < 1024 ? n + ' B' : Math.round(n / 1024) + ' KB';
  }

  function insertText(text) {
    var ta = $('aiInput');
    if (!ta) return;
    var v = ta.value || '';
    var add = (v && !/\n$/.test(v) ? '\n\n' : '') + text;
    ta.value = v + add;
    ta.dispatchEvent(new Event('input'));
    ta.focus();
    try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
  }

  function takeFile(file) {
    if (!file) return;
    if (file.size > LIMIT) {
      toast('文件 ' + sizeText(file.size) + '，超过单文件 200 KB 上限。请分段粘贴。');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      if (!text.trim()) { toast('文件内容为空，未插入'); return; }
      var fence = '```';
      while (text.indexOf(fence) >= 0) fence += '`';
      insertText('【文件 ' + file.name + '，' + sizeText(file.size) + '】\n' + fence + '\n' + text.replace(/\s+$/, '') + '\n' + fence);
    };
    reader.onerror = function () { toast('读取失败，浏览器未授予文件访问权限'); };
    reader.readAsText(file, 'utf-8');
  }

  var CSS = ''
    + '#ai .ai-attach{font:inherit;font-size:12.5px;padding:6px 11px;border-radius:9px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-ink);cursor:pointer;white-space:nowrap}'
    + '#ai .ai-attach:hover{background:var(--ai-soft)}'
    + '#ai .ai-drop{outline:2px dashed rgba(24,37,34,.35);outline-offset:-6px;border-radius:12px}'
    + '#ai .ai-cost{font-variant-numeric:tabular-nums;color:var(--ai-sub)}'
    + '#ai .ai-keys{font-size:12.5px;line-height:2;color:var(--ai-sub)}'
    + '#ai .ai-keys b{color:var(--ai-ink);font-weight:600;display:inline-block;min-width:132px}';

  function style() {
    if ($('aiExtraStyle')) return;
    var st = document.createElement('style');
    st.id = 'aiExtraStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function attachBtn() {
    var bar = document.querySelector('#ai .ai-bar');
    if (!bar || bar.querySelector('.ai-attach')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ai-attach';
    b.textContent = '附件';
    b.addEventListener('click', function () { pick(); });
    var lib = $('aiLibBtn');
    if (lib && lib.parentNode === bar) bar.insertBefore(b, lib);
    else bar.appendChild(b);
  }

  function pick() {
    var inp = $('aiFile');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file';
      inp.id = 'aiFile';
      inp.accept = ACCEPT;
      inp.style.display = 'none';
      inp.addEventListener('change', function () {
        Array.prototype.forEach.call(inp.files || [], takeFile);
        inp.value = '';
      });
      document.body.appendChild(inp);
    }
    inp.click();
  }

  function dnd() {
    var zone = document.querySelector('#ai .ai-compose');
    if (!zone || zone.__drop) return;
    zone.__drop = 1;
    var depth = 0;
    zone.addEventListener('dragenter', function (e) {
      e.preventDefault();
      depth++;
      zone.classList.add('ai-drop');
    });
    zone.addEventListener('dragover', function (e) { e.preventDefault(); });
    zone.addEventListener('dragleave', function () { depth--; if (depth <= 0) zone.classList.remove('ai-drop'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      depth = 0;
      zone.classList.remove('ai-drop');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (!files || !files.length) return;
      Array.prototype.forEach.call(files, takeFile);
    });
  }

  function keysModal() {
    var host = document.getElementById('ai');
    if (!host) return;
    var mask = document.createElement('div');
    mask.className = 'ai-mask';
    mask.innerHTML = '<div class="ai-modal"><h3>快捷键与操作</h3>'
      + '<p class="hint">以下操作对当前配置档生效。</p>'
      + '<div class="ai-keys">'
      + '<div><b>Enter</b>发送（触屏设备需点按钮）</div>'
      + '<div><b>Shift + Enter</b>换行</div>'
      + '<div><b>Ctrl / ⌘ + K</b>聚焦会话搜索</div>'
      + '<div><b>Esc</b>退出编辑重发状态</div>'
      + '<div><b>拖入文件</b>以代码块插入输入框</div>'
      + '<div><b>附件按钮</b>选择文本文件，单文件上限 200 KB</div>'
      + '</div>'
      + '<div class="ai-foot"><span class="msg">附件内容随消息发出，计入上下文长度。</span><button class="btn-ghost" type="button" id="aiKeysOk">关闭</button></div></div>';
    host.appendChild(mask);
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.id === 'aiKeysOk') mask.remove();
    });
  }

  function moreItem() {
    var pop = $('aiMore');
    if (!pop || pop.querySelector('[data-act="keys"]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-act', 'keys');
    b.innerHTML = '快捷键与操作<span class="why">Enter 发送、拖入文件</span>';
    b.addEventListener('click', function () {
      pop.classList.remove('on');
      keysModal();
    });
    pop.appendChild(b);
  }

  function tick() {
    style();
    attachBtn();
    dnd();
    moreItem();
    paintCost();
  }

  function boot() {
    tick();
    setInterval(tick, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
