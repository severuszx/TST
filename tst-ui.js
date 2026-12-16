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
    sec.setAttribute('data-kw', '连接 加入 地址 登录 服务器 进入 版本 java 多人游戏 添加服务器 视频 教程');
    sec.innerHTML = '<h2>怎么进服 <span class="ver-tag ver-both">通用</span></h2>'
      + '<p>Java 版直接加服务器地址；网易版用 Realms 邀请链接。地址都在首页服务器状态卡里，点旁边的「复制」最稳。</p>'
      + '<ol class="wk-steps">'
      + '<li>装 Java 版 1.21.1 客户端，用正版账号登录。版本不对会提示「不兼容的客户端」。</li>'
      + '<li>回到首页，在「Java 版 · the slow tide」那张卡里点「复制」，拿到地址。</li>'
      + '<li>进游戏 →「多人游戏」→「添加服务器」→ 服务器名称随便填，地址栏粘贴刚复制的地址 →「完成」。</li>'
      + '<li>列表里出现服务器后双击进服。第一次进服先去主城领新手礼包，再出去跑。</li>'
      + '</ol>'
      + '<p class="wk-note">进不去先看地址有没有粘全，冒号和端口不能少；还不行就看首页状态卡是不是「离线」。</p>'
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
  var JAVA_ADDR = 'mcp17.rhymc.com:1073';
  var NET_ADDR = 'mc.163.com/open/mc_realms/?realms=270239C36AD';
  var state = { panel: null, tab: null, hidden: [], timer: 0, busy: false, ver: null, and: null };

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

    var ca = row(wrap, 'tl-card');
    row(ca, 'tl-head', '<b>TST 启动器 · 安卓版</b><span class="tl-badge" id="tlAndVer">读取中</span>');
    var andMeta = row(ca, 'tl-line', '正在读取版本清单…');
    andMeta.id = 'tlAndMeta';
    var andNotes = row(ca, 'tl-note');
    andNotes.id = 'tlAndNotes';
    var andActs = row(ca, 'tl-acts');
    var andDl = document.createElement('a');
    andDl.className = 'btn btn-primary';
    andDl.id = 'tlAndDl';
    andDl.textContent = '下载安卓版 APK';
    andDl.style.display = 'none';
    andActs.appendChild(andDl);
    var andSha = document.createElement('button');
    andSha.type = 'button';
    andSha.className = 'btn';
    andSha.id = 'tlAndSha';
    andSha.textContent = '复制校验值';
    andSha.style.display = 'none';
    andSha.onclick = function () { if (state.and && state.and.sha256) copy(state.and.sha256, '校验值已复制'); };
    andActs.appendChild(andSha);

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
    bSha.id = 'tlSha';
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
    row(c2, 'tl-head', '<b>服务器</b><span class="tl-badge" id="tlState">读取中</span>');
    var st = row(c2, 'tl-line', '正在读取在线状态…');
    st.id = 'tlStat';
    var ja = row(c2, 'tl-addr');
    ja.innerHTML = '<code>' + JAVA_ADDR + '</code>';
    var jb = document.createElement('button');
    jb.type = 'button';
    jb.className = 'btn';
    jb.textContent = '复制 Java 版地址';
    jb.onclick = function () { copy(JAVA_ADDR, 'Java 版地址已复制'); };
    ja.appendChild(jb);
    var na = row(c2, 'tl-addr');
    na.innerHTML = '<code>网易版 Realms 邀请链接</code>';
    var nb = document.createElement('button');
    nb.type = 'button';
    nb.className = 'btn';
    nb.textContent = '复制链接';
    nb.onclick = function () { copy('https://' + NET_ADDR, 'Realms 链接已复制'); };
    na.appendChild(nb);

    row(wrap, 'tl-note', '安卓版在手机上直接运行 Java 版客户端，首次启动需下载运行时与游戏库，约 500MB。Windows 版为桌面启动器。');
    return wrap;
  }

  function loadLauncher(manual) {
    var andVer = document.getElementById('tlAndVer');
    var andMeta = document.getElementById('tlAndMeta');
    var andNotes = document.getElementById('tlAndNotes');
    var andDl = document.getElementById('tlAndDl');
    var andSha = document.getElementById('tlAndSha');
    var verBox = document.getElementById('tlVer');
    var meta = document.getElementById('tlMeta');
    var notes = document.getElementById('tlNotes');
    var dl = document.getElementById('tlDl');
    var sha = document.getElementById('tlSha');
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
        if (andVer) { andVer.className = 'tl-badge off'; andVer.textContent = '读取失败'; }
        if (andMeta) andMeta.innerHTML = '清单没有返回可用内容（HTTP ' + xhr.status + '）。点「重新读取」再试。';
        return;
      }
      state.ver = d;
      if (d.android && andVer) {
        state.and = d.android;
        andVer.className = 'tl-badge on';
        andVer.textContent = d.android.version || '已发布';
        var abits = [];
        if (d.android.size) abits.push(fmtSize(d.android.size));
        if (d.android.sha256) abits.push('SHA256 ' + String(d.android.sha256).slice(0, 12));
        if (d.android.minAndroid) abits.push('Android ' + d.android.minAndroid + ' 及以上');
        if (d.android.arch && d.android.arch.length) abits.push(d.android.arch.join(' / '));
        andMeta.innerHTML = abits.length ? abits.join(' · ') : '已发布';
        andNotes.textContent = d.android.notes || '';
        if (d.android.url) { andDl.href = d.android.url; andDl.style.display = ''; }
        if (andSha && d.android.sha256) andSha.style.display = '';
      } else if (andVer) {
        andVer.className = 'tl-badge off';
        andVer.textContent = '未发布';
        andMeta.textContent = '清单里没有安卓版条目';
      }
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
      if (sha && d.sha256) sha.style.display = '';
    };
    xhr.onerror = xhr.ontimeout = function () {
      verBox.className = 'tl-badge off';
      verBox.textContent = '读取失败';
      meta.innerHTML = '网络没有响应。点「重新读取」再试，或在下载页取安装包。';
      if (andVer) { andVer.className = 'tl-badge off'; andVer.textContent = '读取失败'; }
      if (andMeta) andMeta.innerHTML = '网络没有响应。点「重新读取」再试。';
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

    window.addEventListener('hashchange', function () {
      if (location.hash && location.hash !== '#tools') hide();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
