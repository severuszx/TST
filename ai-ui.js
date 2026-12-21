/* TST AI 工具 · 弹层与表单 v2（配置档、提示词库、备份恢复） */
(function () {
  'use strict';
  function A() { return window.TSTAI; }
  function $(id) { return document.getElementById(id); }
  function P() { return window.TSTAI_PAGE || {}; }
  function current() { return P().current ? P().current() : { messages: [], title: '' }; }
  function saveText(name, text) { if (P().saveText) return P().saveText(name, text); }
  function toast(msg) { if (P().toast) return P().toast(msg); }

  function maskNode(inner, cls) {
    var sec = document.getElementById('ai') || document.body;
    var mask = document.createElement('div');
    mask.className = 'ai-mask';
    mask.innerHTML = '<div class="ai-modal' + (cls ? ' ' + cls : '') + '">' + inner + '</div>';
    sec.appendChild(mask);
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    function close() { if (mask.parentNode) mask.parentNode.removeChild(mask); }
    mask.close = close;
    return mask;
  }

  function confirmDlg(title, text, okLabel, onOk) {
    var a = A();
    var mask = maskNode('<div class="ai-dlg"><h3>' + a.escHTML(title) + '</h3><p>' + a.escHTML(text) + '</p>'
      + '<div class="r"><button class="btn-ghost" type="button" data-x="0">取消</button>'
      + '<button class="btn btn-primary" type="button" data-x="1">' + a.escHTML(okLabel) + '</button></div></div>');
    mask.querySelector('[data-x="0"]').addEventListener('click', function () { mask.close(); });
    mask.querySelector('[data-x="1"]').addEventListener('click', function () { mask.close(); onOk(); });
  }

  function pickFile(done) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json,text/plain';
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) { document.body.removeChild(inp); return; }
      var fr = new FileReader();
      fr.onload = function () { done(String(fr.result || '')); document.body.removeChild(inp); };
      fr.onerror = function () { done(''); document.body.removeChild(inp); };
      fr.readAsText(f);
    });
    inp.click();
  }

  function cfgModal() {
    var a = A();
    if (document.getElementById('aiCfgMask')) return;
    var cur = a.activeProfile() || a.blankProfile('deepseek');
    var draft = JSON.parse(JSON.stringify(cur));

    var mask = maskNode(''
      + '<h3>接口配置</h3>'
      + '<p class="hint">任何 OpenAI 兼容接口均可用。密钥只保存在本机浏览器，请求经本站转发，不入库、不写日志。</p>'
      + '<div class="ai-field"><label>配置档</label><div class="ai-inline">'
      + '<select id="cfgPick"></select>'
      + '<button class="btn-ghost" type="button" id="cfgNew">新建</button>'
      + '<button class="btn-ghost" type="button" id="cfgDel">删除</button></div></div>'
      + '<div class="ai-row">'
      + '<div class="ai-field"><label>名称</label><input type="text" id="cfgName" maxlength="24" placeholder="例如：日常对话"></div>'
      + '<div class="ai-field"><label>服务商</label><select id="cfgProv"></select></div>'
      + '</div>'
      + '<div class="ai-field"><label>接口地址</label><input type="text" id="cfgBase" placeholder="https://api.deepseek.com/v1" spellcheck="false"></div>'
      + '<div class="ai-field"><label>API Key</label><div class="ai-inline"><input type="password" id="cfgKey" placeholder="sk-..." spellcheck="false" autocomplete="off"><button class="btn-ghost" type="button" id="cfgEye">显示</button></div></div>'
      + '<div class="ai-row">'
      + '<div class="ai-field"><label>模型</label><input type="text" id="cfgModel" list="cfgModels" spellcheck="false" placeholder="deepseek-chat"><datalist id="cfgModels"></datalist></div>'
      + '<div class="ai-field"><label>上下文窗口（tokens）</label><input type="number" id="cfgCtx" min="2048" max="2000000" step="1024"></div>'
      + '</div>'
      + '<div class="ai-row">'
      + '<div class="ai-field"><label>温度 <i id="cfgTempV"></i></label><input type="range" id="cfgTemp" min="0" max="2" step="0.1"></div>'
      + '<div class="ai-field"><label>top_p <i id="cfgTopV"></i></label><input type="range" id="cfgTop" min="0" max="1" step="0.05"></div>'
      + '</div>'
      + '<div class="ai-row">'
      + '<div class="ai-field"><label>单次上限 tokens</label><input type="number" id="cfgMax" min="64" max="8000" step="64"></div>'
      + '<div class="ai-field"><label>携带历史条数</label><input type="number" id="cfgHist" min="2" max="60" step="2"></div>'
      + '</div>'
      + '<div class="ai-field"><label>系统提示词（对该配置档的全部会话生效）</label><textarea id="cfgSys" maxlength="4000" placeholder="例如：回答只给结论与参数，不写客套与解释。"></textarea></div>'
      + '<label class="ai-check"><input type="checkbox" id="cfgStream"> 流式输出（逐字显示，模型不支持时关闭）</label>'
      + '<div class="ai-foot"><span class="msg" id="cfgMsg"></span>'
      + '<button class="btn-ghost" type="button" id="cfgExport">导出配置</button>'
      + '<button class="btn-ghost" type="button" id="cfgImport">导入配置</button>'
      + '<button class="btn-ghost" type="button" id="cfgTest">测试连接</button>'
      + '<button class="btn" type="button" id="cfgClose">关闭</button>'
      + '<button class="btn btn-primary" type="button" id="cfgSave">保存并启用</button></div>', 'wide');
    mask.id = 'aiCfgMask';

    var pick = mask.querySelector('#cfgPick');
    function paintPick() {
      var l = a.profileList();
      pick.innerHTML = l.length ? l.map(function (p) {
        return '<option value="' + p.id + '">' + a.escHTML((p.name || a.presetOf(p.provider).name) + ' · ' + (p.model || '未选模型')) + '</option>';
      }).join('') : '<option value="">尚未保存任何配置档</option>';
      if (draft.id) pick.value = draft.id;
      if (pick.selectedIndex < 0) pick.selectedIndex = 0;
    }
    function paintModels() {
      var ps = a.presetOf(mask.querySelector('#cfgProv').value);
      mask.querySelector('#cfgModels').innerHTML = (ps.models || []).map(function (m) { return '<option value="' + m + '">'; }).join('');
      var note = mask.querySelector('#cfgProvNote');
      if (!note) {
        note = document.createElement('div');
        note.id = 'cfgProvNote';
        note.style.cssText = 'font-size:11.5px;color:var(--ai-sub);margin-top:5px;line-height:1.7';
        mask.querySelector('#cfgProv').parentNode.appendChild(note);
      }
      note.textContent = ps.note || '';
    }
    function paintRange() {
      mask.querySelector('#cfgTempV').textContent = Number(mask.querySelector('#cfgTemp').value).toFixed(1);
      mask.querySelector('#cfgTopV').textContent = Number(mask.querySelector('#cfgTop').value).toFixed(2);
    }
    function setMsg(t, cls) {
      var m = mask.querySelector('#cfgMsg');
      m.textContent = t || '';
      m.className = 'msg' + (cls ? ' ' + cls : '');
    }
    function load(p) {
      draft = JSON.parse(JSON.stringify(p));
      pick.value = p.id || '';
      if (pick.selectedIndex < 0 && pick.options.length) pick.selectedIndex = 0;
      mask.querySelector('#cfgName').value = p.name || '';
      mask.querySelector('#cfgProv').value = p.provider || 'custom';
      mask.querySelector('#cfgBase').value = p.base || '';
      mask.querySelector('#cfgKey').value = p.key || '';
      mask.querySelector('#cfgModel').value = p.model || '';
      mask.querySelector('#cfgCtx').value = p.ctx || 32768;
      mask.querySelector('#cfgTemp').value = p.temp == null ? 1 : p.temp;
      mask.querySelector('#cfgTop').value = p.topP == null ? 1 : p.topP;
      mask.querySelector('#cfgMax').value = p.maxTokens || 1200;
      mask.querySelector('#cfgHist').value = p.history || 24;
      mask.querySelector('#cfgSys').value = p.system || '';
      mask.querySelector('#cfgStream').checked = p.stream !== false;
      paintRange();
      paintModels();
      setMsg('', '');
    }
    function collect() {
      return {
        id: draft.id || a.uid(),
        name: mask.querySelector('#cfgName').value.trim().slice(0, 24),
        provider: mask.querySelector('#cfgProv').value,
        base: mask.querySelector('#cfgBase').value.trim(),
        key: mask.querySelector('#cfgKey').value.trim(),
        model: mask.querySelector('#cfgModel').value.trim(),
        ctx: Math.round(a.clamp(mask.querySelector('#cfgCtx').value, 2048, 2000000)),
        temp: a.clamp(mask.querySelector('#cfgTemp').value, 0, 2),
        topP: a.clamp(mask.querySelector('#cfgTop').value, 0, 1),
        maxTokens: Math.round(a.clamp(mask.querySelector('#cfgMax').value, 64, 8000)),
        history: Math.round(a.clamp(mask.querySelector('#cfgHist').value, 2, 60)),
        system: mask.querySelector('#cfgSys').value.slice(0, 4000),
        stream: mask.querySelector('#cfgStream').checked
      };
    }
    function validate(p) {
      if (!p.base) return '接口地址不能为空。填服务商给出的地址，例如 https://api.deepseek.com/v1';
      if (!/^https:\/\/[^\s]+$/i.test(p.base)) return '接口地址必须以 https:// 开头，且是公网地址。';
      if (!p.model) return '模型名称不能为空。可点输入框查看该服务商的候选模型。';
      if (p.key && p.key.length < 8) return 'API Key 长度不足 8 位，多半没有复制完整。';
      return '';
    }

    mask.querySelector('#cfgProv').innerHTML = a.PRESETS.map(function (p) {
      return '<option value="' + p.id + '">' + p.name + '</option>';
    }).join('');
    paintPick();
    load(cur);

    pick.addEventListener('change', function () {
      var l = a.profileList();
      for (var i = 0; i < l.length; i++) if (l[i].id === pick.value) { load(l[i]); return; }
    });
    mask.querySelector('#cfgNew').addEventListener('click', function () {
      var p = a.blankProfile(mask.querySelector('#cfgProv').value || 'deepseek');
      load(p);
      pick.value = '';
      setMsg('新配置尚未保存，填写后点「保存并启用」。', '');
    });
    mask.querySelector('#cfgDel').addEventListener('click', function () {
      if (!draft.id) { setMsg('当前是未保存的新配置，无需删除。', ''); return; }
      confirmDlg('删除配置档', '「' + (draft.name || draft.model || '未命名') + '」及其密钥将从本机删除，会话记录保留。', '删除', function () {
        var l = a.profileList().filter(function (x) { return x.id !== draft.id; });
        var cc = a.cfg();
        cc.profiles = l;
        if (cc.activeId === draft.id) cc.activeId = l[0] ? l[0].id : '';
        a.saveCfg(cc);
        mask.close();
        if (P().render) P().render();
        if (l.length) cfgModal();
      });
    });
    mask.querySelector('#cfgProv').addEventListener('change', function () {
      var ps = a.presetOf(this.value);
      var old = a.presetOf(draft.provider);
      var base = mask.querySelector('#cfgBase');
      if (!base.value || base.value === old.base) base.value = ps.base;
      var model = mask.querySelector('#cfgModel');
      if (!model.value || (old.models || []).indexOf(model.value) >= 0) model.value = ps.models[0] || '';
      var ctx = mask.querySelector('#cfgCtx');
      if (!ctx.value || Number(ctx.value) === old.ctx) ctx.value = ps.ctx;
      paintModels();
    });
    mask.querySelector('#cfgTemp').addEventListener('input', paintRange);
    mask.querySelector('#cfgTop').addEventListener('input', paintRange);
    mask.querySelector('#cfgEye').addEventListener('click', function () {
      var k = mask.querySelector('#cfgKey');
      var on = k.type === 'password';
      k.type = on ? 'text' : 'password';
      this.textContent = on ? '隐藏' : '显示';
    });
    mask.querySelector('#cfgClose').addEventListener('click', function () { mask.close(); });
    mask.querySelector('#cfgSave').addEventListener('click', function () {
      var p = collect();
      var bad = validate(p);
      if (bad) { setMsg(bad, 'bad'); return; }
      var l = a.profileList();
      var hit = false;
      for (var i = 0; i < l.length; i++) if (l[i].id === p.id) { l[i] = p; hit = true; }
      if (!hit) {
        if (l.length >= a.LIMIT.profiles) { setMsg('配置档已达 ' + a.LIMIT.profiles + ' 个上限，先删掉不用的。', 'bad'); return; }
        l.unshift(p);
      }
      var cc = a.cfg();
      cc.profiles = l;
      cc.activeId = p.id;
      if (!a.saveCfg(cc)) { setMsg('本机存储写入失败，可能空间已满。先导出备份并清理数据。', 'bad'); return; }
      setMsg('已保存并启用', 'ok');
      if (P().render) P().render();
      setTimeout(function () { if (mask.parentNode) mask.close(); }, 420);
    });
    mask.querySelector('#cfgTest').addEventListener('click', function () {
      var p = collect();
      var bad = validate(p);
      if (bad) { setMsg(bad, 'bad'); return; }
      if (!p.key) { setMsg('测试连接需要 API Key。', 'bad'); return; }
      setMsg('正在请求模型，通常 1 至 5 秒…', '');
      var t0 = Date.now();
      a.streamChat({
        profile: p,
        messages: [{ role: 'user', content: '只回复两个字：可用' }],
        system: '',
        maxTokens: 16,
        stream: false
      }).then(function (res) {
        var dt = ((Date.now() - t0) / 1000).toFixed(1) + 's';
        if (res && res.ok) {
          setMsg('连接成功（' + dt + '）：模型返回「' + String(res.text || '').slice(0, 24) + '」', 'ok');
        } else {
          setMsg((a.ERR[res.error] || res.error) + (res.detail ? '（' + dt + '）上游：' + String(res.detail).slice(0, 120) : ''), 'bad');
        }
      });
    });
    mask.querySelector('#cfgExport').addEventListener('click', function () {
      saveText('tst-ai-config.json', JSON.stringify({ app: 'TST AI 配置', v: 2, profiles: a.profileList() }, null, 2));
    });
    mask.querySelector('#cfgImport').addEventListener('click', function () {
      pickFile(function (text) {
        var obj = null;
        try { obj = JSON.parse(text); } catch (e) { setMsg('文件不是有效 JSON。', 'bad'); return; }
        var arr = obj && (obj.profiles || (obj instanceof Array ? obj : null));
        if (!arr || !arr.length) { setMsg('文件里没有 profiles 数组。', 'bad'); return; }
        var cc = a.cfg();
        var map = {};
        cc.profiles.forEach(function (p) { map[p.id] = 1; });
        var n = 0;
        arr.forEach(function (p) {
          if (!p || !p.id || map[p.id]) return;
          map[p.id] = 1;
          cc.profiles.unshift(p);
          n++;
        });
        cc.profiles = cc.profiles.slice(0, a.LIMIT.profiles);
        if (!cc.activeId && cc.profiles[0]) cc.activeId = cc.profiles[0].id;
        a.saveCfg(cc);
        setMsg('已导入 ' + n + ' 个配置档', 'ok');
        paintPick();
        load(a.activeProfile() || a.blankProfile());
        if (P().render) P().render();
      });
    });
  }

  var pmGroup = '全部';
  function promptModal() {
    var a = A();
    if (document.getElementById('aiPMask')) return;
    var mask = maskNode(''
      + '<h3>提示词库</h3>'
      + '<p class="hint">点「填入」把模板写进输入框。模板里的 {{变量}} 会先让你填值。内容只存本机。</p>'
      + '<div class="pm-tabs" id="pmTabs"></div>'
      + '<div id="pmList" style="max-height:38vh;overflow:auto"></div>'
      + '<div style="border-top:1px solid var(--ai-line);margin-top:6px;padding-top:11px">'
      + '<div class="ai-row"><div class="ai-field"><label>分组</label><input type="text" id="pmGroup" maxlength="12" placeholder="写作 / 开发 / 我的"></div>'
      + '<div class="ai-field"><label>名称</label><input type="text" id="pmName" maxlength="20" placeholder="例如：日报生成"></div></div>'
      + '<div class="ai-field"><label>正文</label><textarea id="pmText" maxlength="4000" placeholder="用 {{主题}} 标注需要替换的位置"></textarea></div>'
      + '<div class="ai-foot"><span class="msg" id="pmMsg"></span><button class="btn-ghost" type="button" id="pmFromMsg">从当前对话取素材</button><button class="btn" type="button" id="pmAdd">添加</button><button class="btn btn-primary" type="button" id="pmClose">关闭</button></div>'
      + '</div>', 'wide');
    mask.id = 'aiPMask';

    function groups() {
      var g = ['全部'];
      a.promptLib().forEach(function (x) { if (g.indexOf(x.group) < 0) g.push(x.group); });
      return g;
    }
    function paint() {
      var tabs = mask.querySelector('#pmTabs');
      tabs.innerHTML = groups().map(function (g) {
        return '<button type="button" data-g="' + a.escHTML(g) + '" class="' + (g === pmGroup ? 'on' : '') + '">' + a.escHTML(g) + '</button>';
      }).join('');
      tabs.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { pmGroup = b.getAttribute('data-g'); paint(); });
      });
      var list = a.promptLib().filter(function (x) { return pmGroup === '全部' || x.group === pmGroup; });
      var box = mask.querySelector('#pmList');
      if (!list.length) {
        box.innerHTML = '<div style="font-size:12.5px;color:var(--ai-sub);padding:10px 2px">该分组下没有提示词。在下方新增，或切到「全部」。</div>';
        return;
      }
      box.innerHTML = list.map(function (x) {
        return '<div class="pm-item"><div class="n"><span>' + a.escHTML(x.name) + '</span><em>' + a.escHTML(x.group) + '</em></div>'
          + '<div class="x">' + a.escHTML(x.text) + '</div>'
          + '<div class="a"><button type="button" data-id="' + x.id + '" data-act="use">填入</button>'
          + '<button type="button" data-id="' + x.id + '" data-act="edit">编辑</button>'
          + '<button type="button" data-id="' + x.id + '" data-act="del" class="del">删除</button></div></div>';
      }).join('');
      box.querySelectorAll('button[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-id');
          var lib = a.promptLib();
          var it = null;
          for (var i = 0; i < lib.length; i++) if (lib[i].id === id) it = lib[i];
          if (!it) return;
          var act = b.getAttribute('data-act');
          if (act === 'use') { mask.close(); insertPrompt(it); return; }
          if (act === 'edit') {
            mask.querySelector('#pmGroup').value = it.group;
            mask.querySelector('#pmName').value = it.name;
            mask.querySelector('#pmText').value = it.text;
            var add = mask.querySelector('#pmAdd');
            add.textContent = '保存修改';
            add.__edit = id;
            mask.querySelector('#pmMsg').textContent = '正在修改「' + it.name + '」，保存后覆盖原条目。';
            return;
          }
          if (act === 'del') {
            confirmDlg('删除提示词', '「' + it.name + '」将从本机删除。', '删除', function () {
              a.savePromptLib(a.promptLib().filter(function (y) { return y.id !== id; }));
              paint();
            });
          }
        });
      });
    }
    paint();

    mask.querySelector('#pmClose').addEventListener('click', function () { mask.close(); });
    mask.querySelector('#pmAdd').addEventListener('click', function () {
      var g = mask.querySelector('#pmGroup').value.trim() || '我的';
      var n = mask.querySelector('#pmName').value.trim();
      var t = mask.querySelector('#pmText').value.trim();
      var msg = mask.querySelector('#pmMsg');
      if (!n) { msg.textContent = '名称不能为空。'; msg.className = 'msg bad'; return; }
      if (!t) { msg.textContent = '正文不能为空。'; msg.className = 'msg bad'; return; }
      var lib = a.promptLib();
      var editId = this.__edit;
      if (editId) {
        for (var i = 0; i < lib.length; i++) {
          if (lib[i].id === editId) { lib[i].group = g.slice(0, 12); lib[i].name = n.slice(0, 20); lib[i].text = t; }
        }
        this.__edit = null;
        this.textContent = '添加';
        msg.textContent = '已保存修改';
      } else {
        lib.push({ id: a.uid(), group: g.slice(0, 12), name: n.slice(0, 20), text: t });
        msg.textContent = '已添加';
      }
      if (!a.savePromptLib(lib)) { msg.textContent = '本机存储写入失败，先清理数据。'; msg.className = 'msg bad'; return; }
      msg.className = 'msg ok';
      mask.querySelector('#pmName').value = '';
      mask.querySelector('#pmText').value = '';
      paint();
    });
    mask.querySelector('#pmFromMsg').addEventListener('click', function () {
      var s = current();
      var ms = s.messages || [];
      if (!ms.length) { mask.querySelector('#pmMsg').textContent = '当前会话没有内容可取材。'; return; }
      mask.querySelector('#pmText').value = String(ms[0].content || '').slice(0, 1500);
      if (!mask.querySelector('#pmName').value) mask.querySelector('#pmName').value = '来自「' + String(s.title || '对话').slice(0, 12) + '」';
      mask.querySelector('#pmMsg').textContent = '已填入第一条提问，可改写成通用模板。';
    });
  }

  function insertPrompt(item) {
    var a = A();
    var ta = $('aiInput');
    if (!ta) return;
    var vars = [];
    String(item.text || '').replace(/\{\{\s*([^}]{1,16}?)\s*\}\}/g, function (m, k) {
      if (vars.indexOf(k) < 0) vars.push(k);
      return m;
    });
    if (!vars.length) {
      ta.value = item.text;
      ta.focus();
      ta.dispatchEvent(new Event('input'));
      return;
    }
    var mask = maskNode('<h3>填写变量</h3><p class="hint">模板里的变量会替换成下面的值；留空则保留占位符。</p>'
      + '<div class="pm-var">' + vars.map(function (k) {
        return '<div class="f"><label>' + a.escHTML(k) + '</label><input type="text" data-k="' + a.escHTML(k) + '"></div>';
      }).join('') + '</div>'
      + '<div class="ai-foot"><span class="msg"></span><button class="btn-ghost" type="button" id="pvCancel">取消</button><button class="btn btn-primary" type="button" id="pvOk">填入</button></div>');
    mask.querySelector('#pvOk').addEventListener('click', function () {
      var vals = {};
      mask.querySelectorAll('input[data-k]').forEach(function (i) { vals[i.getAttribute('data-k')] = i.value.trim(); });
      ta.value = a.fillVars(item.text, vals);
      ta.focus();
      ta.dispatchEvent(new Event('input'));
      mask.close();
    });
    mask.querySelector('#pvCancel').addEventListener('click', function () { mask.close(); });
  }

  function dataModal() {
    var a = A();
    if (document.getElementById('aiDataMask')) return;
    var mask = maskNode('<h3>备份与数据</h3>'
      + '<p class="hint">导出为 JSON，可在另一台设备恢复。默认不含密钥；勾选后文件里会带明文密钥，注意存放位置。</p>'
      + '<label class="ai-check"><input type="checkbox" id="dtKey"> 导出时包含 API Key</label>'
      + '<div class="ai-row" style="margin-top:4px"><div class="ai-field" style="flex:1"><label>本机数据</label>'
      + '<div style="font-size:12.5px;line-height:1.9;color:var(--ai-sub)" id="dtStat"></div></div></div>'
      + '<div class="ai-foot"><span class="msg" id="dtMsg"></span>'
      + '<button class="btn-ghost" type="button" id="dtClose">关闭</button>'
      + '<button class="btn-ghost" type="button" id="dtRestore">从文件恢复</button>'
      + '<button class="btn" type="button" id="dtWipe">清除本机数据</button>'
      + '<button class="btn btn-primary" type="button" id="dtExport">导出备份</button></div>', 'wide');
    mask.id = 'aiDataMask';
    var sess = a.sessions();
    var msgs = sess.reduce(function (n, s) { return n + (s.messages || []).length; }, 0);
    var bytes = 0;
    try {
      bytes = (localStorage.getItem('tst_ai_sess_v2') || '').length + (localStorage.getItem('tst_ai_cfg_v2') || '').length;
    } catch (e) {}
    mask.querySelector('#dtStat').innerHTML = sess.length + ' 个会话 · ' + msgs + ' 条消息 · 约 ' + (bytes / 1024).toFixed(0) + ' KB<br>'
      + a.profileList().length + ' 个配置档 · ' + a.promptLib().length + ' 条提示词';
    mask.querySelector('#dtClose').addEventListener('click', function () { mask.close(); });
    mask.querySelector('#dtExport').addEventListener('click', function () {
      saveText('tst-ai-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(a.backup(mask.querySelector('#dtKey').checked), null, 2));
      mask.querySelector('#dtMsg').textContent = '已导出';
      mask.querySelector('#dtMsg').className = 'msg ok';
    });
    mask.querySelector('#dtRestore').addEventListener('click', function () {
      pickFile(function (text) {
        var obj = null;
        try { obj = JSON.parse(text); } catch (e) {
          mask.querySelector('#dtMsg').textContent = '文件不是有效 JSON。';
          mask.querySelector('#dtMsg').className = 'msg bad';
          return;
        }
        var bad = a.restore(obj);
        if (bad) {
          mask.querySelector('#dtMsg').textContent = bad;
          mask.querySelector('#dtMsg').className = 'msg bad';
          return;
        }
        mask.querySelector('#dtMsg').textContent = '已恢复，会话与配置合并完成';
        mask.querySelector('#dtMsg').className = 'msg ok';
        if (P().render) P().render();
      });
    });
    mask.querySelector('#dtWipe').addEventListener('click', function () {
      confirmDlg('清除本机数据', '会话、配置档（含密钥）、提示词库全部删除，无法恢复。确定要清除时先导出备份。', '清除', function () {
        try {
          ['tst_ai_cfg_v2', 'tst_ai_sess_v2', 'tst_ai_lib_v2', 'tst_ai_profiles_v1', 'tst_ai_active_v1', 'tst_ai_sessions_v1', 'tst_ai_prompts_v1'].forEach(function (k) {
            localStorage.removeItem(k);
          });
        } catch (e) {}
        mask.close();
        location.reload();
      });
    });
  }

  window.TSTAIUI = { cfg: cfgModal, prompts: promptModal, data: dataModal, confirm: confirmDlg, insert: insertPrompt };
})();