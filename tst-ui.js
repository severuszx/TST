(function () {
  var overlay = null, pending = null;

  function ensureStyle() {
    if (document.getElementById('tstUiStyle')) return;
    var s = document.createElement('style');
    s.id = 'tstUiStyle';
    s.textContent = [
      '.tstui-mask{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9998;display:flex;align-items:center;justify-content:center;padding:18px;}',
      '.tstui-box{width:min(440px,100%);background:var(--card,#fff);color:var(--text,#16181d);border:1px solid var(--border,#e2e4e8);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.22);padding:18px;font-family:inherit;}',
      '.tstui-title{font-size:16px;font-weight:700;margin-bottom:6px;}',
      '.tstui-desc{font-size:13px;line-height:1.6;color:var(--text-secondary,#60646c);margin-bottom:12px;white-space:pre-wrap;}',
      '.tstui-field{margin-bottom:10px;}',
      '.tstui-label{font-size:13px;font-weight:600;margin-bottom:5px;display:block;}',
      '.tstui-input{width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid var(--border,#dcdfe4);border-radius:8px;background:var(--bg,#fff);color:var(--text,#16181d);font-size:14px;font-family:inherit;outline:none;}',
      '.tstui-input:focus{border-color:var(--accent,#3b82f6);}',
      '.tstui-err{font-size:12px;color:#d33;min-height:16px;margin:-4px 0 6px;}',
      '.tstui-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:8px;}',
      '.tstui-btn{padding:8px 16px;border-radius:8px;border:1px solid var(--border,#dcdfe4);background:var(--card,#fff);color:var(--text,#16181d);font-size:14px;font-family:inherit;cursor:pointer;}',
      '.tstui-btn.primary{background:var(--accent,#16181d);border-color:var(--accent,#16181d);color:#fff;}',
      '.tstui-btn.danger{background:#c83232;border-color:#c83232;color:#fff;}',
      '.tstui-btn:disabled{opacity:.55;cursor:default;}'
    ].join('');
    document.head.appendChild(s);
  }

  function settle(v) {
    var p = pending;
    pending = null;
    if (p) { try { p(v); } catch (e) {} }
  }

  function close() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    settle(null);
  }

  function open(opts) {
    ensureStyle();
    if (overlay) close();
    overlay = document.createElement('div');
    overlay.className = 'tstui-mask';
    var box = document.createElement('div');
    box.className = 'tstui-box';
    overlay.appendChild(box);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });

    var title = document.createElement('div');
    title.className = 'tstui-title';
    title.textContent = opts.title || '提示';
    box.appendChild(title);
    if (opts.desc) {
      var d = document.createElement('div');
      d.className = 'tstui-desc';
      d.textContent = opts.desc;
      box.appendChild(d);
    }

    var fields = opts.fields || [];
    var inputs = {};
    fields.forEach(function (f) {
      var wrap = document.createElement('div');
      wrap.className = 'tstui-field';
      var lab = document.createElement('label');
      lab.className = 'tstui-label';
      lab.textContent = f.label || f.name;
      wrap.appendChild(lab);
      var inp;
      if ((f.type || 'text') === 'textarea') {
        inp = document.createElement('textarea');
        inp.rows = f.rows || 6;
      } else {
        inp = document.createElement('input');
        inp.type = f.type || 'text';
      }
      inp.className = 'tstui-input';
      inp.value = f.value || '';
      inp.placeholder = f.placeholder || '';
      if (f.maxlength) inp.maxLength = f.maxlength;
      wrap.appendChild(inp);
      box.appendChild(wrap);
      inputs[f.name] = inp;
    });

    var err = document.createElement('div');
    err.className = 'tstui-err';
    box.appendChild(err);

    var actions = document.createElement('div');
    actions.className = 'tstui-actions';
    var cancel = document.createElement('button');
    cancel.className = 'tstui-btn';
    cancel.type = 'button';
    cancel.textContent = opts.cancelText || '取消';
    cancel.onclick = close;
    actions.appendChild(cancel);

    var ok = document.createElement('button');
    ok.className = 'tstui-btn ' + (opts.danger ? 'danger' : 'primary');
    ok.type = 'button';
    ok.textContent = opts.okText || '确定';
    ok.onclick = function () {
      var vals = {};
      for (var k in inputs) vals[k] = inputs[k].value;
      if (opts.validate) {
        var v = opts.validate(vals);
        if (typeof v === 'string' && v) { err.textContent = v; return; }
        if (v === false) return;
      }
      close();
      settle(opts.singleValue ? vals[fields[0].name] : (fields.length ? vals : true));
      if (opts.onDone) { try { opts.onDone(vals); } catch (e) {} }
    };
    actions.appendChild(ok);
    box.appendChild(actions);

    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); ok.click(); }
    });

    document.body.appendChild(overlay);
    var first = fields.length ? inputs[fields[0].name] : null;
    if (first) { try { first.focus(); } catch (e) {} }
  }

  function promiseOpen(opts) {
    return new Promise(function (resolve) { pending = resolve; open(opts); });
  }

  window.TSTUI = {
    form: function (opts) { open(opts); },
    alert: function (text, title) {
      return promiseOpen({ title: title || '提示', desc: text, okText: '知道了', cancelText: '关闭' });
    },
    confirm: function (text, opts) {
      opts = opts || {};
      return promiseOpen({ title: opts.title || '确认', desc: text, okText: opts.okText || '确定', cancelText: opts.cancelText || '取消', danger: opts.danger !== false });
    },
    ask: function (opts) {
      opts = opts || {};
      return promiseOpen({ title: opts.title || '请输入', desc: opts.desc || '', okText: opts.okText || '确定', fields: [{ name: 'v', label: opts.label || '', type: opts.type || 'text', value: opts.value || '', placeholder: opts.placeholder || '', maxlength: opts.maxlength }], singleValue: true });
    },
    close: close
  };
})();

(function () {
  function connectGuide() {
    var sec = document.getElementById('wk-connect');
    if (!sec) return;
    sec.setAttribute('data-kw', '连接 加入 地址 登录 服务器 进入 版本 网易 基岩 realms 邀请链接 教程');
    sec.innerHTML = '<h2>怎么进服 <span class="ver-tag ver-be">网易</span></h2>'
      + '<p>服务器以网易《我的世界》基岩版开放，用 Realms 邀请链接进入。</p>'
      + '<ol class="wk-steps">'
      + '<li>手机或电脑装网易《我的世界》，版本 1.21.50。</li>'
      + '<li>回到首页，在服务器卡里点「复制链接」，取走 Realms 邀请链接。</li>'
      + '<li>打开游戏，用复制的链接进入对应 Realms 房间。</li>'
      + '<li>第一次进服会弹公告，读完关掉；功能在「服务器设定」界面，不用输指令。</li>'
      + '</ol>'
      + '<p class="wk-note">进不去先确认版本号是 1.21.50，版本不一致会直接连不上。</p>'
      + '<div class="wk-video-wrap"><video class="wk-video" controls preload="metadata" playsinline src="https://aka.doubaocdn.com/s/TxfALlitFf"></video>'
      + '<p class="wk-video-cap">21 秒实机演示：从官网复制地址到游戏里添加服务器</p></div>';
    }
  function connectStyle() {
    if (document.getElementById('wkVideoStyle')) return;
    var s = document.createElement('style');
    s.id = 'wkVideoStyle';
    s.textContent = '#wk .wk-steps{margin:0 0 12px;padding-left:22px;}#wk .wk-steps li{font-size:13.5px;line-height:1.95;margin-bottom:8px;}#wk .wk-video-wrap{margin:14px 0 4px;max-width:760px;}#wk .wk-video{display:block;width:100%;aspect-ratio:16/9;background:#000;border:1px solid var(--border);border-radius:8px;}#wk .wk-video-cap{font-size:12px;color:var(--text-secondary);margin:6px 0 0;line-height:1.6;}';
    document.head.appendChild(s);
  }
  connectStyle();
  connectGuide();
})();

(function () {
  var NET_ADDR = 'mc.163.com/open/mc_realms/?realms=270239C36AD';
  var state = { panel: null, tab: null, hidden: [], timer: 0, busy: false, ver: null };

  function fmtSize(n) {
    if (!n || n <= 0) return '';
    return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:#182522;color:#F8FAF8;font-size:13px;padding:9px 16px;border-radius:8px;z-index:100000;opacity:0;transition:opacity .18s;';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; });
    setTimeout(function () {
      t.style.opacity = '0';
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 220);
    }, 1600);
  }

  function copy(text, tip) {
    var ok = function () { toast(tip || '已复制'); };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-200px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) { done = false; }
      document.body.removeChild(ta);
      if (done) ok(); else toast('复制失败，长按文字手动选取');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else fallback();
  }

  function style() {
    if (document.getElementById('tlStyle')) return;
    var s = document.createElement('style');
    s.id = 'tlStyle';
    s.textContent = [
      '#tlWrap{display:none;margin-top:14px;}',
      '#tlWrap .tl-card{background:var(--card,#fff);border:1px solid var(--border,#e3eae4);border-radius:12px;padding:14px 16px;margin-bottom:12px;}',
      '#tlWrap .tl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;}',
      '#tlWrap .tl-head b{font-size:15px;}',
      '#tlWrap .tl-badge{font-size:12px;padding:2px 8px;border-radius:999px;border:1px solid var(--border,#e3eae4);color:var(--text-secondary,#69766f);}',
      '#tlWrap .tl-badge.on{color:#1c7b52;border-color:#bfe0cd;background:#eef7f1;}',
      '#tlWrap .tl-badge.off{color:#9a4b3f;border-color:#e8cdc7;background:#fbf1ef;}',
      '#tlWrap .tl-line{font-size:13px;line-height:1.9;color:var(--text-secondary,#69766f);}',
      '#tlWrap .tl-line b{color:var(--text,#182522);font-weight:600;}',
      '#tlWrap .tl-note{font-size:13px;line-height:1.75;color:var(--text-secondary,#69766f);white-space:pre-wrap;margin:8px 0 0;}',
      '#tlWrap .tl-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}',
      '#tlWrap .tl-acts .btn{flex:1 1 auto;}',
      '#tlWrap .tl-addr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;}',
      '#tlWrap .tl-addr code{flex:1 1 160px;font-family:ui-monospace,Consolas,monospace;font-size:13px;background:rgba(127,127,127,.09);border-radius:7px;padding:7px 10px;word-break:break-all;}',
      '#tlWrap .tl-addr .btn{flex:0 0 auto;}'
    ].join('');
    document.head.appendChild(s);
  }

  function row(parent, cls, html) {
    var d = document.createElement('div');
    d.className = cls || 'tl-line';
    if (html != null) d.innerHTML = html;
    parent.appendChild(d);
    return d;
  }

  function build() {
    var wrap = document.createElement('div');
    wrap.id = 'tlWrap';

    var c1 = row(wrap, 'tl-card');
    row(c1, 'tl-head', '<b>TSTLauncher</b><span class="tl-badge" id="tlVer">读取中</span>');
    var meta = row(c1, 'tl-line', '正在读取版本清单…');
    meta.id = 'tlMeta';
    var notes = row(c1, 'tl-note');
    notes.id = 'tlNotes';
    var a1 = row(c1, 'tl-acts');
    var dl = document.createElement('a');
    dl.className = 'btn btn-primary';
    dl.id = 'tlDl';
    dl.textContent = '下载 Windows 版';
    dl.style.display = 'none';
    a1.appendChild(dl);
    var bSha = document.createElement('button');
    bSha.type = 'button';
    bSha.className = 'btn';
    bSha.textContent = '复制校验值';
    bSha.style.display = 'none';
    bSha.onclick = function () { if (state.ver && state.ver.sha256) copy(state.ver.sha256, '校验值已复制'); };
    a1.appendChild(bSha);
    var bRe = document.createElement('button');
    bRe.type = 'button';
    bRe.className = 'btn';
    bRe.textContent = '重新读取';
    bRe.onclick = function () { loadLauncher(true); };
    a1.appendChild(bRe);

    var c2 = row(wrap, 'tl-card');
    row(c2, 'tl-head', '<b>网易版 Realms 邀请链接</b>');
    var na = row(c2, 'tl-addr');
    na.innerHTML = '<code>Realms 邀请链接</code>';
    var nb = document.createElement('button');
    nb.type = 'button';
    nb.className = 'btn';
    nb.textContent = '复制链接';
    nb.onclick = function () { copy('https://' + NET_ADDR, 'Realms 链接已复制'); };
    na.appendChild(nb);

    row(wrap, 'tl-note', '手机浏览器不提供启动器运行环境，本页用于查询启动器版本与获取安装包。');
    return wrap;
  }

  function loadLauncher(manual) {
    var verBox = document.getElementById('tlVer');
    var meta = document.getElementById('tlMeta');
    var notes = document.getElementById('tlNotes');
    var dl = document.getElementById('tlDl');
    if (!verBox) return;
    if (manual) { meta.textContent = '正在重新读取清单…'; notes.textContent = ''; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/launcher/version.json?t=' + Date.now(), true);
    xhr.timeout = 9000;
    xhr.onload = function () {
      var d = null;
      try { d = JSON.parse(xhr.responseText); } catch (e) { d = null; }
      if (xhr.status !== 200 || !d || !d.version) {
        verBox.className = 'tl-badge off';
        verBox.textContent = '读取失败';
        meta.innerHTML = '清单没有返回可用内容（HTTP ' + xhr.status + '）。点「重新读取」，或在下载页取安装包。';
        return;
      }
      state.ver = d;
      verBox.className = 'tl-badge on';
      verBox.textContent = 'v' + d.version;
      var bits = [];
      if (d.size) bits.push(fmtSize(d.size));
      if (d.sha256) bits.push('SHA256 ' + String(d.sha256).slice(0, 12));
      if (d.force && Number(d.force) > 0) bits.push('强制更新');
      meta.innerHTML = bits.length ? bits.join(' · ') : '已发布 ' + d.version;
      notes.textContent = d.notes || '';
      if (d.url) {
        dl.href = d.url;
        dl.style.display = '';
      }
    };
    xhr.onerror = xhr.ontimeout = function () {
      verBox.className = 'tl-badge off';
      verBox.textContent = '读取失败';
      meta.innerHTML = '网络没有响应。点「重新读取」再试，或在下载页取安装包。';
    };
    xhr.send();
  }

  function loadStatus() {
    var box = document.getElementById('tlState');
    var line = document.getElementById('tlStat');
    if (!box || state.busy) return;
    state.busy = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/server-status?t=' + Date.now(), true);
    xhr.timeout = 9000;
    xhr.onload = function () {
      state.busy = false;
      var d = null;
      try { d = JSON.parse(xhr.responseText); } catch (e) { d = null; }
      if (xhr.status !== 200 || !d) {
        box.className = 'tl-badge off';
        box.textContent = '读取失败';
        line.textContent = '状态接口没有返回数据（HTTP ' + xhr.status + '），15 秒后自动重试。';
        return;
      }
      if (d.status === 'online') {
        box.className = 'tl-badge on';
        box.textContent = '在线';
        var bits = ['<b>' + (d.online || 0) + '</b>' + (d.max ? ' / ' + d.max : '') + ' 人在线'];
        if (d.tps) bits.push('TPS <b>' + Number(d.tps).toFixed(1) + '</b>');
        if (d.ts) bits.push('上报于 ' + new Date(d.ts).toLocaleTimeString('zh-CN', { hour12: false }));
        line.innerHTML = bits.join(' · ');
      } else {
        box.className = 'tl-badge off';
        box.textContent = '离线';
        var tail = d.ts ? '，最后一次上报 ' + new Date(d.ts).toLocaleString('zh-CN', { hour12: false }) : '';
        line.innerHTML = '服务器当前离线' + tail + '。开服后这一行会自动变成在线。';
      }
    };
    xhr.onerror = xhr.ontimeout = function () {
      state.busy = false;
      box.className = 'tl-badge off';
      box.textContent = '读取失败';
      line.textContent = '状态接口没有响应（超时 9 秒），15 秒后自动重试。';
    };
    xhr.send();
  }

  function show() {
    if (state.panel) state.panel.style.display = '';
    loadLauncher(false);
    loadStatus();
    stop();
    state.timer = setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      if (state.panel && state.panel.style.display !== 'none') loadStatus();
    }, 15000);
  }

  function stop() {
    if (state.timer) { clearInterval(state.timer); state.timer = 0; }
  }

  function hide() {
    if (state.panel) state.panel.style.display = 'none';
    stop();
  }

  function boot() {
    if (document.getElementById('tlWrap')) return;
    var tabs = document.getElementById('toolsTabs');
    var body = document.getElementById('toolsBody');
    if (!tabs || !body) return;
    style();
    var card = body.parentNode;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-tmode', 'launcher');
    btn.innerHTML = '<b>启动器</b><span>版本 / 下载 / 进服</span>';
    tabs.appendChild(btn);
    state.tab = btn;
    state.panel = build();
    card.insertBefore(state.panel, body);

    tabs.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== tabs && !(t.getAttribute && t.getAttribute('data-tmode'))) t = t.parentNode;
      if (!t || t === tabs) return;
      var all = tabs.querySelectorAll('button[data-tmode]');
      for (var i = 0; i < all.length; i++) all[i].className = '';
      t.className = 'on';
      if (t === btn) {
        e.stopPropagation();
        var hides = card.querySelectorAll('.search-row, #toolsTip, #toolsAdmin');
        state.hidden = [];
        for (var j = 0; j < hides.length; j++) {
          state.hidden.push([hides[j], hides[j].style.display]);
          hides[j].style.display = 'none';
        }
        body.style.display = 'none';
        show();
      } else {
        hide();
        body.style.display = '';
        for (var k = 0; k < state.hidden.length; k++) state.hidden[k][0].style.display = state.hidden[k][1];
        state.hidden = [];
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 残留区块运行时清理：页面缓存中的旧内容在此移除，与静态文件改动互为兜底 */
(function () {
  function drop(sel) {
    var n = document.querySelectorAll(sel);
    for (var i = 0; i < n.length; i++) if (n[i].parentNode) n[i].parentNode.removeChild(n[i]);
  }
  function fixKnown() {
    var all = document.querySelectorAll('p,li,div.hint,div.faq-a,td');
    for (var i = 0; i < all.length; i++) {
      var t = all[i].textContent || '';
      if (t.indexOf('Java 版成交后钱自动进余额') >= 0) { all[i].textContent = '网易版全球市场扣 10% 出售手续费，成交后货款进入余额。'; continue; }
      if (t.indexOf('Java 版：适用于') >= 0) { all[i].textContent = '网易版：适用于 title / tellraw 命令的 § 文本。'; continue; }
    }
    drop('button[data-ver="java"]');
    var hint = document.getElementById('verHint');
    if (hint) hint.textContent = '网易版：适用于 title / tellraw 命令的 § 文本。';
  }
  function sweepRoot() {
    var sel = 'p,li,td,th,dd,dt,h1,h2,h3,h4,h5,button,label,.chip,.ver-tag,.hint,.note,.faq-q,.faq-a';
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-uid')) continue;
      var t = el.textContent || '';
      if (t.indexOf('Java') < 0) continue;
      if (t.length > 300) continue;
      if (el.querySelector(sel)) continue;
      if (el.parentNode) el.parentNode.removeChild(el);
    }
  }
  function run() {
    drop('.java-bar');
    drop('#plugins');
    drop('.nav-link[data-nav="plugins"]');
    drop('.wk2-art[data-uid="wk-java"],.wk2-art[data-uid="wk-cmds"],.wk2-art[data-uid="wk-ver"]');
    drop('a[data-wk="wk-java"],a[data-wk="wk-cmds"],a[data-wk="wk-ver"]');
    drop('button[data-f="java"]');
    drop('#wk2Filter button[data-f="java"]');
    drop('#wk2Nav h4[data-g="java"],#wk2Nav div[data-gb="java"]');
    drop('a[data-uid="wk-java"],a[data-uid="wk-cmds"],a[data-uid="wk-ver"]');
    drop('#ch4');
    drop('#ruleToc a[href="#ch4"]');
    var ruleScope = document.querySelectorAll('#ruleContent p');
    for (var k = 0; k < ruleScope.length; k++) {
      var rt = ruleScope[k].textContent || '';
      if (rt.indexOf('适用范围：网易基岩版 TST 山头、Java') >= 0) {
        ruleScope[k].textContent = '生效日期：2026年10月13日　|　适用范围：网易基岩版 TST 山头、官方网站及 App';
        break;
      }
    }
    var banner = document.querySelectorAll('#homeCards p');
    for (var i = 0; i < banner.length; i++) {
      if (banner[i].textContent.indexOf('Paper 1.21.1') >= 0) {
        banner[i].innerHTML = '<span class="ver-tag ver-be">网易</span> 基岩 1.21.50';
        break;
      }
    }
    var titles = document.querySelectorAll('.section-title');
    for (var j = 0; j < titles.length; j++) {
      if (titles[j].textContent.trim() === '服务器历史') {
        var card = titles[j].nextElementSibling;
        if (card) card.parentNode.removeChild(card);
        titles[j].parentNode.removeChild(titles[j]);
        break;
      }
    }
    var metas = document.querySelectorAll('.wk2-meta,.wk2-sub,.section-sub,.page-sub');
    for (var q = 0; q < metas.length; q++) {
      var mt = metas[q].textContent || '';
      if (mt.indexOf('Java') >= 0) metas[q].textContent = mt.replace(/Java[^·|]*·\s*/g, '').replace(/Java[^·|]*/g, '').trim();
    }
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var hitT = [];
    while (tw.nextNode()) { if (tw.currentNode.nodeValue.indexOf('Java 1.21.1') >= 0) hitT.push(tw.currentNode); }
    for (var w = 0; w < hitT.length; w++) hitT[w].nodeValue = hitT[w].nodeValue.replace(/Java 1\.21\.1\s*·\s*/g, '').replace(/Java 1\.21\.1/g, '');
    fixKnown();
    sweepRoot();
  }
  function boot() { run(); setTimeout(run, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', run);
})();
