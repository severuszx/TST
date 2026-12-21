/* TST AI 工具 · 页面层 v2
 * 会话、消息、配置入口、提示词、快捷键、客户端内嵌模式。弹层在 ai-ui.js。
 */
(function () {
  'use strict';
  var TITLE = 'AI 工具 - The Slow Tide';
  var $ = function (id) { return document.getElementById(id); };
  function A() { return window.TSTAI; }
  function native() { return window.TSTNative || null; }
  function embed() {
    try { return /(^|[?&])embed=1/.test(location.search); } catch (e) { return false; }
  }
  var state = {
    sid: '', generating: false, abort: null, live: null, liveThink: null,
    query: '', editing: -1, sideOpen: false, startedAt: 0, booted: false
  };

  function toast(msg) {
    var n = native();
    if (n && typeof n.toast === 'function') { try { n.toast(msg); return; } catch (e) {} }
    if (typeof window.showToast === 'function') { window.showToast(msg); return; }
    fallbackToast(msg);
  }
  var toastBox = null;
  function fallbackToast(msg) {
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.style.cssText = 'position:fixed;left:50%;bottom:58px;transform:translateX(-50%);background:rgba(24,37,34,.94);color:#fff;font-size:13px;line-height:1.6;padding:9px 16px;border-radius:10px;z-index:2147483000;max-width:78vw;text-align:center;';
      document.body.appendChild(toastBox);
    }
    toastBox.textContent = msg;
    toastBox.style.display = 'block';
    clearTimeout(fallbackToast._t);
    fallbackToast._t = setTimeout(function () { if (toastBox) toastBox.style.display = 'none'; }, 2600);
  }
  function copy(text, okMsg) {
    var n = native();
    if (n && typeof n.copy === 'function') {
      try { n.copy(text); toast(okMsg || '已复制'); return; } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg || '已复制'); }, function () { toast('浏览器未授予剪贴板权限，手动选中后复制'); });
      return;
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    toast(ok ? (okMsg || '已复制') : '浏览器未授予剪贴板权限，手动选中后复制');
  }
  function when(ts, withDate) {
    var d = new Date(ts || Date.now());
    function p(x) { return x < 10 ? '0' + x : '' + x; }
    var hm = p(d.getHours()) + ':' + p(d.getMinutes());
    if (!withDate) return hm;
    var now = new Date();
    if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + hm;
  }
  function secs(ms) { return (ms / 1000).toFixed(1) + 's'; }

  var CSS = ''
    + '#ai{--ai-bg:#F8FAF8;--ai-ink:#182522;--ai-sub:#69766F;--ai-line:rgba(24,37,34,.12);--ai-card:#fff;--ai-soft:rgba(24,37,34,.05);--ai-bad:#A63A2C;--ai-ok:#3F6F52}'
    + '#ai .ai-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}'
    + '#ai .ai-head .ttl{font-size:17px;font-weight:600;letter-spacing:.2px}'
    + '#ai .ai-head .sub{font-size:12.5px;color:var(--ai-sub);line-height:1.7;flex:1;min-width:150px}'
    + '#ai .ai-head .sub b{color:var(--ai-ink);font-weight:600}'
    + '#ai .btn-ghost{font:inherit;font-size:12.5px;padding:6px 11px;border-radius:9px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-ink);cursor:pointer;line-height:1.4;white-space:nowrap}'
    + '#ai .btn-ghost:hover{background:var(--ai-soft)}'
    + '#ai .btn-ghost[disabled]{opacity:.5;cursor:default}'
    + '#ai .ai-note{font-size:12.5px;line-height:1.8;color:var(--ai-sub);margin:0 0 12px}'
    + '#ai .ai-body{display:grid;grid-template-columns:264px minmax(0,1fr);gap:12px;align-items:stretch;height:min(calc(100vh - 210px),820px);min-height:520px}'
    + '#ai.ai-embed .ai-body{height:calc(100vh - 118px);min-height:320px}'
    + '#ai .ai-side{border:1px solid var(--ai-line);border-radius:14px;background:var(--ai-card);display:flex;flex-direction:column;overflow:hidden;min-height:0}'
    + '#ai .ai-side .s-top{padding:10px;border-bottom:1px solid var(--ai-line);display:flex;flex-direction:column;gap:8px}'
    + '#ai .ai-side input[type=search]{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:7px 10px;border-radius:9px;border:1px solid var(--ai-line);background:var(--ai-bg);color:var(--ai-ink)}'
    + '#ai .ai-side input[type=search]::-webkit-search-cancel-button{display:none}'
    + '#ai .ai-new{display:flex;gap:8px}'
    + '#ai .ai-new .btn-primary{flex:1}'
    + '#ai .ai-slist{flex:1;overflow:auto;min-height:0}'
    + '#ai .ai-sitem{padding:9px 10px;border-bottom:1px solid var(--ai-line);cursor:pointer;position:relative}'
    + '#ai .ai-sitem:last-child{border-bottom:0}'
    + '#ai .ai-sitem:hover{background:var(--ai-soft)}'
    + '#ai .ai-sitem.on{background:rgba(24,37,34,.075)}'
    + '#ai .ai-sitem .t{font-size:13px;line-height:1.5;display:flex;gap:6px;align-items:baseline}'
    + '#ai .ai-sitem .t span.x{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#ai .ai-sitem .t i{font-style:normal;font-size:10.5px;color:var(--ai-sub);border:1px solid var(--ai-line);border-radius:4px;padding:0 3px;flex:none}'
    + '#ai .ai-sitem .d{font-size:11.5px;color:var(--ai-sub);margin-top:3px;display:flex;gap:8px}'
    + '#ai .ai-sitem .d em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}'
    + '#ai .ai-sitem .acts{position:absolute;right:6px;top:6px;display:none;gap:2px;background:var(--ai-card);border:1px solid var(--ai-line);border-radius:7px;padding:1px}'
    + '#ai .ai-sitem:hover .acts{display:flex}'
    + '#ai .ai-sitem .acts button{border:0;background:none;color:var(--ai-sub);font:inherit;font-size:11.5px;padding:2px 5px;cursor:pointer;border-radius:5px}'
    + '#ai .ai-sitem .acts button:hover{background:var(--ai-soft);color:var(--ai-ink)}'
    + '#ai .ai-sitem .rename{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:4px 7px;border:1px solid var(--ai-ink);border-radius:6px;background:var(--ai-card);color:var(--ai-ink)}'
    + '#ai .ai-side .s-foot{border-top:1px solid var(--ai-line);padding:8px 10px;display:flex;gap:8px;align-items:center;font-size:11.5px;color:var(--ai-sub)}'
    + '#ai .ai-side .s-foot button{border:0;background:none;color:var(--ai-sub);font:inherit;font-size:11.5px;cursor:pointer;padding:0;text-decoration:underline}'
    + '#ai .ai-main{border:1px solid var(--ai-line);border-radius:14px;background:var(--ai-card);display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;position:relative}'
    + '#ai .ai-ctx{display:flex;align-items:center;gap:9px;padding:8px 14px;border-bottom:1px solid var(--ai-line);font-size:11.5px;color:var(--ai-sub)}'
    + '#ai .ai-ctx .bar{flex:1;height:4px;border-radius:99px;background:var(--ai-soft);overflow:hidden;max-width:260px}'
    + '#ai .ai-ctx .bar i{display:block;height:100%;width:0;background:#3F6F52;border-radius:99px;transition:width .18s}'
    + '#ai .ai-ctx .bar i.warn{background:#B07A22}'
    + '#ai .ai-ctx .bar i.over{background:var(--ai-bad)}'
    + '#ai .ai-ctx .spot{color:var(--ai-bad);cursor:pointer;text-decoration:underline;background:none;border:0;font:inherit;font-size:11.5px;padding:0}'
    + '#ai .ai-msgs{flex:1;overflow:auto;padding:14px 16px 6px;min-height:0;scroll-behavior:smooth}'
    + '#ai .ai-m{margin:0 0 18px;max-width:100%}'
    + '#ai .ai-m .who{font-size:11.5px;color:var(--ai-sub);display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 5px}'
    + '#ai .ai-m .who b{color:var(--ai-ink);font-weight:600;font-size:12px}'
    + '#ai .ai-m .who .mt{font-variant-numeric:tabular-nums}'
    + '#ai .ai-bubble{font-size:14px;line-height:1.85;word-break:break-word;color:var(--ai-ink)}'
    + '#ai .ai-m.me .ai-bubble{background:var(--ai-soft);border-radius:12px;padding:10px 13px}'
    + '#ai .ai-m.me .ai-bubble p:last-child{margin-bottom:0}'
    + '#ai .ai-bubble p{margin:0 0 10px}'
    + '#ai .ai-bubble h2,#ai .ai-bubble h3,#ai .ai-bubble h4,#ai .ai-bubble h5,#ai .ai-bubble h6{margin:16px 0 8px;font-size:15px;line-height:1.5}'
    + '#ai .ai-bubble ul,#ai .ai-bubble ol{margin:0 0 10px;padding-left:22px}'
    + '#ai .ai-bubble li{margin:4px 0}'
    + '#ai .ai-bubble code{background:rgba(24,37,34,.07);padding:1px 5px;border-radius:4px;font-size:12.8px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}'
    + '#ai .ai-bubble a{color:#2E5E4A;text-decoration:underline;text-underline-offset:2px}'
    + '#ai .ai-bubble blockquote{margin:0 0 10px;padding:2px 0 2px 11px;border-left:2px solid var(--ai-line);color:var(--ai-sub)}'
    + '#ai .ai-bubble hr{border:0;border-top:1px solid var(--ai-line);margin:14px 0}'
    + '#ai .ai-bubble table{border-collapse:collapse;width:100%;margin:0 0 12px;font-size:13px;table-layout:auto}'
    + '#ai .ai-bubble th,#ai .ai-bubble td{border:1px solid var(--ai-line);padding:6px 9px;text-align:left;vertical-align:top;word-break:break-word}'
    + '#ai .ai-bubble th{background:var(--ai-soft);font-weight:600;white-space:nowrap}'
    + '#ai .ai-pre{position:relative;background:#101915;color:#DCE9E1;border-radius:10px;padding:13px;overflow:auto;font-size:12.5px;line-height:1.72;margin:0 0 12px}'
    + '#ai .ai-pre[data-lang]:not([data-lang=""]){padding-top:30px}'
    + '#ai .ai-pre:before{content:attr(data-lang);position:absolute;top:0;left:0;font-size:10.5px;letter-spacing:.4px;text-transform:uppercase;color:rgba(220,233,225,.5);padding:3px 9px}'
    + '#ai .ai-pre[data-lang=""]:before{display:none}'
    + '#ai .ai-pre code{background:none;color:inherit;padding:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}'
    + '#ai .ai-pre .cp{position:absolute;top:6px;right:6px;font-size:11px;padding:3px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#DCE9E1;cursor:pointer;opacity:0;transition:opacity .15s}'
    + '#ai .ai-pre:hover .cp{opacity:1}'
    + '#ai .think{border:1px solid var(--ai-line);border-radius:9px;margin:0 0 9px;overflow:hidden;background:var(--ai-bg)}'
    + '#ai .think summary{font-size:11.5px;color:var(--ai-sub);padding:6px 10px;cursor:pointer;list-style:none}'
    + '#ai .think summary::-webkit-details-marker{display:none}'
    + '#ai .think .tx{font-size:12.5px;line-height:1.8;color:var(--ai-sub);padding:0 10px 9px;white-space:pre-wrap;max-height:260px;overflow:auto}'
    + '#ai .ai-fold{border:0;background:none;padding:0;margin-top:6px;font:inherit;font-size:12.5px;color:var(--ai-sub);text-decoration:underline;cursor:pointer}'
    + '#ai .m-acts{display:flex;gap:12px;margin-top:7px;font-size:11.5px;color:var(--ai-sub);flex-wrap:wrap}'
    + '#ai .m-acts button{border:0;background:none;padding:0;font:inherit;font-size:11.5px;color:var(--ai-sub);cursor:pointer}'
    + '#ai .m-acts button:hover{color:var(--ai-ink);text-decoration:underline}'
    + '#ai .ai-err{font-size:13px;line-height:1.8;color:var(--ai-bad);margin:6px 0 0;padding:9px 11px;border-radius:9px;background:rgba(166,58,44,.06);border:1px solid rgba(166,58,44,.18)}'
    + '#ai .ai-err .dt{font-size:11.5px;color:var(--ai-sub);margin-top:4px;word-break:break-all}'
    + '#ai .ai-err .row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}'
    + '#ai .ai-err .row button{font:inherit;font-size:12px;padding:4px 10px;border-radius:7px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-ink);cursor:pointer}'
    + '#ai .ai-empty{padding:26px 6px;font-size:13.5px;line-height:1.95;color:var(--ai-sub)}'
    + '#ai .ai-empty b{color:var(--ai-ink);font-weight:600;display:block;margin-bottom:6px;font-size:14px}'
    + '#ai .ai-empty ol{margin:0 0 14px;padding-left:20px}'
    + '#ai .ai-empty .q{display:flex;gap:8px;flex-wrap:wrap}'
    + '#ai .ai-empty .q button{font:inherit;font-size:12.5px;padding:6px 12px;border-radius:999px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-ink);cursor:pointer}'
    + '#ai .ai-empty .q button:hover{background:var(--ai-soft)}'
    + '#ai .ai-jump{position:absolute;right:18px;bottom:132px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-ink);font:inherit;font-size:12px;padding:5px 11px;border-radius:99px;cursor:pointer;box-shadow:0 4px 14px rgba(24,37,34,.1);display:none;z-index:5}'
    + '#ai .ai-compose{border-top:1px solid var(--ai-line);padding:10px 12px 12px;background:var(--ai-card)}'
    + '#ai .ai-editbar{display:none;align-items:center;gap:8px;font-size:11.5px;color:var(--ai-sub);margin:0 0 8px;padding:6px 9px;border-radius:8px;background:var(--ai-soft)}'
    + '#ai .ai-editbar.on{display:flex}'
    + '#ai .ai-editbar .x{flex:1}'
    + '#ai .ai-compose textarea{width:100%;box-sizing:border-box;min-height:64px;max-height:200px;resize:none;font:inherit;font-size:14px;line-height:1.7;padding:10px 12px;border:1px solid var(--ai-line);border-radius:11px;background:var(--ai-card);color:var(--ai-ink);outline:none}'
    + '#ai .ai-compose textarea:focus{border-color:rgba(24,37,34,.4)}'
    + '#ai .ai-compose textarea[disabled]{background:var(--ai-bg);color:var(--ai-sub)}'
    + '#ai .ai-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}'
    + '#ai .ai-bar .meta{font-size:11.5px;color:var(--ai-sub);flex:1;min-width:110px;font-variant-numeric:tabular-nums}'
    + '#ai .ai-bar .meta.warn{color:#B07A22}'
    + '#ai .ai-bar .meta.over{color:var(--ai-bad)}'
    + '#ai .ai-offline{font-size:12.5px;line-height:1.8;padding:8px 11px;border-radius:9px;background:rgba(176,122,34,.09);border:1px solid rgba(176,122,34,.25);color:#7A5416;margin:0 0 10px}'
    + '@keyframes aiFade{from{opacity:0}to{opacity:1}}'
    + '#ai .ai-mask{position:fixed;inset:0;background:rgba(16,25,21,.44);z-index:99990;display:flex;align-items:center;justify-content:center;padding:14px;animation:aiFade .12s ease-out}'
    + '#ai .ai-modal{width:100%;max-width:620px;max-height:88vh;overflow:auto;background:var(--ai-card);border-radius:14px;border:1px solid var(--ai-line);padding:16px 18px 18px;box-shadow:0 24px 60px rgba(16,25,21,.24)}'
    + '#ai .ai-modal.wide{max-width:760px}'
    + '#ai .ai-modal h3{margin:0 0 3px;font-size:15.5px;font-weight:600}'
    + '#ai .ai-modal .hint{font-size:12px;color:var(--ai-sub);line-height:1.8;margin:0 0 13px}'
    + '#ai .ai-field{margin:0 0 11px}'
    + '#ai .ai-field>label{font-size:12px;color:var(--ai-sub);margin:0 0 5px;display:flex;justify-content:space-between;gap:8px}'
    + '#ai .ai-field>label i{font-style:normal;font-variant-numeric:tabular-nums}'
    + '#ai .ai-field input[type=text],#ai .ai-field input[type=password],#ai .ai-field input[type=number],#ai .ai-field select,#ai .ai-field textarea{width:100%;box-sizing:border-box;font:inherit;font-size:13.5px;padding:8px 10px;border:1px solid var(--ai-line);border-radius:9px;background:var(--ai-card);color:var(--ai-ink);outline:none}'
    + '#ai .ai-field input:focus,#ai .ai-field select:focus,#ai .ai-field textarea:focus{border-color:rgba(24,37,34,.4)}'
    + '#ai .ai-field textarea{min-height:72px;resize:vertical;line-height:1.7}'
    + '#ai .ai-field input[type=range]{width:100%;accent-color:#182522}'
    + '#ai .ai-row{display:flex;gap:10px;flex-wrap:wrap}'
    + '#ai .ai-row .ai-field{flex:1;min-width:132px}'
    + '#ai .ai-inline{display:flex;gap:8px;align-items:center}'
    + '#ai .ai-inline input{flex:1}'
    + '#ai .ai-check{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--ai-sub);margin:0 0 11px}'
    + '#ai .ai-check input{accent-color:#182522}'
    + '#ai .ai-foot{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;padding-top:13px;border-top:1px solid var(--ai-line)}'
    + '#ai .ai-foot .msg{font-size:12px;flex:1;min-width:130px;line-height:1.7;color:var(--ai-sub)}'
    + '#ai .ai-foot .msg.bad{color:var(--ai-bad)}'
    + '#ai .ai-foot .msg.ok{color:var(--ai-ok)}'
    + '#ai .pm-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 11px}'
    + '#ai .pm-tabs button{font:inherit;font-size:12px;padding:4px 10px;border-radius:99px;border:1px solid var(--ai-line);background:var(--ai-card);color:var(--ai-sub);cursor:pointer}'
    + '#ai .pm-tabs button.on{background:var(--ai-ink);color:#F8FAF8;border-color:var(--ai-ink)}'
    + '#ai .pm-item{border:1px solid var(--ai-line);border-radius:10px;padding:9px 11px;margin:0 0 8px}'
    + '#ai .pm-item .n{font-size:13px;font-weight:600;display:flex;gap:8px;align-items:center}'
    + '#ai .pm-item .n span{flex:1}'
    + '#ai .pm-item .n em{font-style:normal;font-size:11px;font-weight:400;color:var(--ai-sub);border:1px solid var(--ai-line);border-radius:4px;padding:0 4px}'
    + '#ai .pm-item .x{font-size:12px;color:var(--ai-sub);line-height:1.75;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    + '#ai .pm-item .a{display:flex;gap:10px;margin-top:7px;font-size:11.5px}'
    + '#ai .pm-item .a button{border:0;background:none;padding:0;font:inherit;font-size:11.5px;color:#2E5E4A;cursor:pointer;text-decoration:underline}'
    + '#ai .pm-item .a button.del{color:var(--ai-bad)}'
    + '#ai .pm-var{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}'
    + '#ai .pm-var label{font-size:11.5px;color:var(--ai-sub);display:block;margin-bottom:3px}'
    + '#ai .pm-var .f{flex:1;min-width:110px}'
    + '#ai .pm-var input{width:100%;box-sizing:border-box;font:inherit;font-size:12.5px;padding:5px 8px;border-radius:7px;border:1px solid var(--ai-line);background:var(--ai-bg);color:var(--ai-ink)}'
    + '#ai .ai-dlg{width:100%;max-width:400px;background:var(--ai-card);border-radius:14px;border:1px solid var(--ai-line);padding:18px}'
    + '#ai .ai-dlg h3{margin:0 0 6px;font-size:15px}'
    + '#ai .ai-dlg p{margin:0 0 14px;font-size:13px;line-height:1.8;color:var(--ai-sub)}'
    + '#ai .ai-dlg .r{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}'
    + '#ai .ai-pop{position:absolute;right:0;top:calc(100% + 6px);background:var(--ai-card);border:1px solid var(--ai-line);border-radius:11px;box-shadow:0 14px 36px rgba(16,25,21,.16);padding:6px;min-width:186px;z-index:60;display:none}'
    + '#ai .ai-pop.on{display:block}'
    + '#ai .ai-pop button{display:block;width:100%;text-align:left;border:0;background:none;font:inherit;font-size:12.5px;padding:7px 10px;border-radius:7px;color:var(--ai-ink);cursor:pointer;white-space:nowrap}'
    + '#ai .ai-pop button:hover{background:var(--ai-soft)}'
    + '#ai .ai-pop button b{font-weight:600}'
    + '#ai .ai-pop .sp{height:1px;background:var(--ai-line);margin:5px 4px}'
    + '#ai .ai-pop .why{display:block;font-size:11px;color:var(--ai-sub);font-weight:400;margin-top:2px}'
    + '#ai #aiSideBtn{display:none}'
    + '#ai .ai-sdrawer{position:fixed;inset:0;z-index:99985;background:rgba(16,25,21,.4);display:none}'
    + '#ai .ai-sdrawer.on{display:block}'
    + '#ai .ai-sdrawer .bd{position:absolute;left:0;top:0;bottom:0;width:min(88vw,340px);background:var(--ai-card);display:flex;flex-direction:column;box-shadow:12px 0 40px rgba(16,25,21,.2)}'
    + '@media(min-width:861px){#ai #aiSideBtn{display:none!important}#ai .ai-sdrawer{display:none!important}}'
    + '@media(max-width:860px){'
    + '#ai .ai-head{gap:6px;margin-bottom:8px}'
    + '#ai .ai-head .ttl{font-size:16px;width:100%;order:1}'
    + '#ai .ai-head .sub{flex:1 1 100%;order:2;font-size:12px;line-height:1.65}'
    + '#ai .ai-head .btn-ghost,#ai .ai-head>span{order:3}'
    + '#ai .ai-body{grid-template-columns:1fr;height:calc(100vh - 232px);min-height:400px}'
    + '#ai .ai-side{display:none}'
    + '#ai #aiSideBtn{display:inline-block}'
    + '#ai .ai-msgs{padding:12px 12px 4px}'
    + '#ai .ai-sitem .acts{display:flex;position:static;border:0;padding:0;margin-top:5px;background:none;justify-content:flex-end}'
    + '#ai .ai-bubble{font-size:14px}'
    + '#ai .ai-jump{bottom:120px;right:12px}'
    + '#ai .ai-modal{max-height:92vh;padding:15px}'
    + '#ai .ai-foot{position:sticky;bottom:-15px;background:var(--ai-card);padding-bottom:4px}'
    + '}'
    + '#ai.ai-embed .ai-head{margin-bottom:8px}'
    + '#ai.ai-embed .ai-note{display:none}'
    + 'body.tst-ai-open #axiFab{display:none!important}'
    + 'body.tst-ai-embed .page:not(#ai){display:none!important}';

  function shell() {
    var sec = document.getElementById('ai');
    if (sec) return sec;
    sec = document.createElement('section');
    sec.id = 'ai';
    sec.className = 'page' + (embed() ? ' ai-embed' : '');
    sec.innerHTML = ''
      + '<style>' + CSS + '</style>'
      + '<div class="container">'
      + '<div class="ai-head">'
      + '<div class="ttl">AI 工具</div>'
      + '<div class="sub" id="aiHeadSub"></div>'
      + '<button class="btn-ghost" type="button" id="aiSideBtn">会话</button>'
      + '<button class="btn-ghost" type="button" id="aiCfgBtn">接口配置</button>'
      + '<button class="btn-ghost" type="button" id="aiPromptBtn">提示词</button>'
      + '<span style="position:relative"><button class="btn-ghost" type="button" id="aiMoreBtn">更多</button><span class="ai-pop" id="aiMore"></span></span>'
      + '</div>'
      + '<p class="ai-note">自带密钥调用第三方模型。密钥只存本机浏览器，请求经本站转发，不入库、不写日志。可以聊天，也可以当工作助手处理文案、代码与日志。</p>'
      + '<div id="aiOffline"></div>'
      + '<div class="ai-body">'
      + '<aside class="ai-side" id="aiSide">'
      + '<div class="s-top"><input type="search" id="aiSearch" placeholder="搜索会话与内容"><div class="ai-new"><button class="btn btn-primary" type="button" id="aiNewBtn">新对话</button></div></div>'
      + '<div class="ai-slist" id="aiSList"></div>'
      + '<div class="s-foot"><span id="aiFootCnt"></span><button type="button" id="aiDataBtn" style="margin-left:auto">备份与数据</button></div>'
      + '</aside>'
      + '<div class="ai-main">'
      + '<div class="ai-ctx" id="aiCtx"></div>'
      + '<div class="ai-msgs" id="aiMsgs"></div>'
      + '<button class="ai-jump" type="button" id="aiJump">回到底部</button>'
      + '<div class="ai-compose">'
      + '<div class="ai-editbar" id="aiEditBar"><span class="x" id="aiEditTxt"></span><button class="btn-ghost" type="button" id="aiEditCancel">取消</button></div>'
      + '<textarea id="aiInput" rows="2"></textarea>'
      + '<div class="ai-bar">'
      + '<button class="btn btn-primary" type="button" id="aiSend">发送</button>'
      + '<button class="btn-ghost" type="button" id="aiStop" style="display:none">停止</button>'
      + '<span class="meta" id="aiMeta"></span>'
      + '<button class="btn-ghost" type="button" id="aiLibBtn">提示词</button>'
      + '<button class="btn-ghost" type="button" id="aiExportBtn">导出</button>'
      + '</div>'
      + '</div>'
      + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="ai-sdrawer" id="aiSDrawer"><div class="bd" id="aiSDrawerBd"></div></div>';
    var anchor = document.getElementById('servers') || document.getElementById('event');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else document.body.appendChild(sec);

    sec.querySelector('#aiCfgBtn').addEventListener('click', function () { cfgModal(); });
    sec.querySelector('#aiPromptBtn').addEventListener('click', function () { promptModal(); });
    sec.querySelector('#aiLibBtn').addEventListener('click', function () { promptModal(); });
    sec.querySelector('#aiNewBtn').addEventListener('click', function () { newSession(); });
    sec.querySelector('#aiSideBtn').addEventListener('click', function () { toggleDrawer(true); });
    sec.querySelector('#aiSDrawer').addEventListener('click', function (e) {
      if (e.target === sec.querySelector('#aiSDrawer')) toggleDrawer(false);
    });
    sec.querySelector('#aiDataBtn').addEventListener('click', function () { dataModal(); });
    sec.querySelector('#aiMoreBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      $('aiMore').classList.toggle('on');
    });
    sec.querySelector('#aiMore').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]');
      if (!b) return;
      $('aiMore').classList.remove('on');
      moreAct(b.getAttribute('data-act'));
    });
    document.addEventListener('click', function () {
      var pop = document.getElementById('aiMore');
      if (pop) pop.classList.remove('on');
    });
    sec.querySelector('#aiSearch').addEventListener('input', function () {
      state.query = this.value.trim();
      renderSessions();
    });
    sec.querySelector('#aiSend').addEventListener('click', send);
    sec.querySelector('#aiStop').addEventListener('click', function () { if (state.abort) state.abort(); });
    sec.querySelector('#aiExportBtn').addEventListener('click', exportMD);
    sec.querySelector('#aiEditCancel').addEventListener('click', function () { cancelEdit(); });
    sec.querySelector('#aiJump').addEventListener('click', function () { scrollBottom(true); });
    var msgs = sec.querySelector('#aiMsgs');
    msgs.addEventListener('scroll', function () {
      var near = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80;
      sec.querySelector('#aiJump').style.display = (near || msgs.scrollTop < 240) ? 'none' : 'block';
    });
    return sec;
  }

  function toggleDrawer(on) {
    var d = $('aiSDrawer');
    if (!d) return;
    state.sideOpen = on;
    d.classList.toggle('on', on);
    if (!on) return;
    var bd = $('aiSDrawerBd');
    bd.innerHTML = '';
    var close = document.createElement('button');
    close.className = 'btn-ghost';
    close.type = 'button';
    close.textContent = '关闭';
    close.style.margin = '8px 10px 0';
    close.addEventListener('click', function () { toggleDrawer(false); });
    bd.appendChild(close);
    var side = $('aiSide').cloneNode(true);
    side.removeAttribute('id');
    side.style.display = 'flex';
    side.style.height = 'auto';
    side.style.border = '0';
    side.style.borderRadius = '0';
    bd.appendChild(side);
    bindSide(side);
    paintSessions(side.querySelector('.ai-slist'));
  }

  function ensureSession() {
    var a = A();
    var list = a.sortSessions(a.sessions());
    if (!list.length) {
      var s = a.blankSession();
      a.saveSessions([s]);
      state.sid = s.id;
      return s;
    }
    var id = state.sid;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    state.sid = list[0].id;
    return list[0];
  }
  function current() {
    var list = A().sessions();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.sid) return list[i];
    return ensureSession();
  }
  function persist(s) {
    var a = A();
    var list = a.sessions();
    var hit = false;
    for (var i = 0; i < list.length; i++) if (list[i].id === s.id) { list[i] = s; hit = true; break; }
    if (!hit) list.unshift(s);
    if (!a.saveSessions(list)) toast('本机存储空间不足，会话未保存。请到「备份与数据」导出后清理。');
  }
  function newSession() {
    var a = A();
    var p = a.activeProfile();
    var s = a.blankSession(p ? p.id : '');
    var list = a.sessions();
    list.unshift(s);
    a.saveSessions(list);
    state.sid = s.id;
    state.editing = -1;
    toggleDrawer(false);
    render();
    var ta = $('aiInput');
    if (ta) ta.focus();
  }
  function dropSession(id) {
    var a = A();
    var s = null;
    var list = a.sessions();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) s = list[i];
    if (!s) return;
    confirmDlg('删除会话', '「' + (s.title || '新对话') + '」的 ' + (s.messages || []).length + ' 条消息将从本机删除，导出过的文件不受影响。', '删除', function () {
      var rest = a.sessions().filter(function (x) { return x.id !== id; });
      a.saveSessions(rest);
      if (state.sid === id) state.sid = rest[0] ? rest[0].id : '';
      render();
    });
  }
  function renameSession(id, node) {
    var a = A();
    var list = a.sessions();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) continue;
      var host = node.querySelector('.t');
      var old = list[i].title || '';
      host.innerHTML = '';
      var inp = document.createElement('input');
      inp.className = 'rename';
      inp.type = 'text';
      inp.value = old;
      inp.maxLength = 40;
      host.appendChild(inp);
      inp.focus();
      inp.select();
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); commit(true); }
        if (e.key === 'Escape') { e.preventDefault(); commit(false); }
      });
      inp.addEventListener('blur', function () { commit(true); });
      function commit(save) {
        if (!save) { renderSessions(); return; }
        var v = inp.value.trim().slice(0, 40);
        if (!v) { renderSessions(); return; }
        var l2 = a.sessions();
        for (var k = 0; k < l2.length; k++) if (l2[k].id === id) l2[k].title = v;
        a.saveSessions(l2);
        render();
      }
      return;
    }
  }
  function togglePin(id) {
    var a = A();
    var list = a.sessions();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) list[i].pinned = !list[i].pinned;
    a.saveSessions(list);
    render();
  }

  function flat(t) {
    return String(t || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*|__|`|~~/g, '')
      .replace(/^\s*[->+*]\s+/gm, '')
      .replace(/^\s*\d+\.\s+/gm, '')
      .replace(/\|/g, ' ')
      .replace(/^\s*-{3,}\s*$/gm, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function matchSession(s, q) {
    if (!q) return true;
    if ((s.title || '').toLowerCase().indexOf(q.toLowerCase()) >= 0) return true;
    var ms = s.messages || [];
    for (var i = 0; i < ms.length; i++) if ((ms[i].content || '').toLowerCase().indexOf(q.toLowerCase()) >= 0) return true;
    return false;
  }
  function hitText(s, q) {
    if (!q) return '';
    var ms = s.messages || [];
    for (var i = 0; i < ms.length; i++) {
      var c = ms[i].content || '';
      var at = c.toLowerCase().indexOf(q.toLowerCase());
      if (at >= 0) return c.slice(Math.max(0, at - 12), at + q.length + 22);
    }
    return '';
  }
  function paintSessions(box) {
    if (!box) box = $('aiSList');
    if (!box) return;
    var a = A();
    var list = a.sortSessions(a.sessions()).filter(function (s) { return matchSession(s, state.query); });
    var total = a.sessions().length;
    var cnt = $('aiFootCnt');
    if (cnt) cnt.textContent = total + ' 个会话';
    if (!list.length) {
      box.innerHTML = '<div class="ai-empty" style="padding:16px 12px;font-size:12.5px">'
        + (state.query ? '没有匹配「' + a.escHTML(state.query) + '」的会话。清空搜索框查看全部。' : '还没有会话。点「新对话」开始。')
        + '</div>';
      return;
    }
    box.innerHTML = list.map(function (s) {
      var hit = hitText(s, state.query);
      var last = s.messages && s.messages.length ? (s.messages[s.messages.length - 1].content || '') : '';
      var preview = flat(hit || last);
      return '<div class="ai-sitem' + (s.id === state.sid ? ' on' : '') + '" data-sid="' + s.id + '">'
        + '<div class="t">' + (s.pinned ? '<i>置顶</i>' : '') + '<span class="x">' + a.escHTML(s.title || '新对话') + '</span></div>'
        + '<div class="d"><em>' + a.escHTML(preview.slice(0, 40) || '空会话') + '</em><span>' + when(s.updated) + '</span></div>'
        + '<div class="acts"><button type="button" data-act="pin">' + (s.pinned ? '取消置顶' : '置顶') + '</button>'
        + '<button type="button" data-act="rename">改名</button>'
        + '<button type="button" data-act="del">删除</button></div>'
        + '</div>';
    }).join('');
  }
  function bindSide(root) {
    if (!root) return;
    var search = root.querySelector('input[type=search]');
    if (search) {
      search.value = state.query;
      search.addEventListener('input', function () { state.query = this.value.trim(); renderSessions(); });
    }
    var nb = root.querySelector('.ai-new button');
    if (nb) nb.addEventListener('click', newSession);
    var list = root.querySelector('.ai-slist');
    if (list) {
      list.addEventListener('click', function (e) {
        var item = e.target.closest('.ai-sitem');
        if (!item) return;
        var id = item.getAttribute('data-sid');
        var b = e.target.closest('button[data-act]');
        if (b) {
          e.stopPropagation();
          var act = b.getAttribute('data-act');
          if (act === 'del') dropSession(id);
          else if (act === 'rename') renameSession(id, item);
          else if (act === 'pin') togglePin(id);
          return;
        }
        if (state.generating && state.abort) state.abort();
        state.sid = id;
        state.editing = -1;
        toggleDrawer(false);
        render();
      });
    }
  }
  function renderSessions() {
    paintSessions($('aiSList'));
    if (state.sideOpen) {
      var bd = $('aiSDrawerBd');
      if (bd) paintSessions(bd.querySelector('.ai-slist'));
    }
  }

  function renderHead() {
    var a = A();
    var p = a.activeProfile();
    var box = $('aiHeadSub');
    if (!box) return;
    if (!p) {
      box.innerHTML = '未配置接口。填写 <b>API Key</b> 与模型后可用。';
    } else if (!p.key) {
      box.innerHTML = '<b>' + a.escHTML(p.model || '未选模型') + '</b> · 缺少密钥，填入后即可发送。';
    } else {
      box.innerHTML = '<b>' + a.escHTML(p.model || '未选模型') + '</b> · ' + (p.stream === false ? '非流式' : '流式') + ' · 温度 ' + (p.temp == null ? 1 : p.temp);
    }
    var more = $('aiMore');
    if (more && !more.innerHTML) {
      more.innerHTML = '<button type="button" data-act="export">导出当前会话<span class="why">Markdown 文件</span></button>'
        + '<button type="button" data-act="copyall">复制全部对话</button>'
        + '<button type="button" data-act="trim">精简上下文<span class="why">保留最近 6 条</span></button>'
        + '<div class="sp"></div>'
        + '<button type="button" data-act="data">备份与数据</button>'
        + '<button type="button" data-act="clear">清空当前上下文<span class="why">保留会话与标题</span></button>';
    }
  }

  function renderCtx() {
    var a = A();
    var p = a.activeProfile();
    var s = current();
    var box = $('aiCtx');
    if (!box) return;
    if (!p) { box.innerHTML = '<span>上下文</span><span style="flex:1"></span><span>未配置接口</span>'; return; }
    var used = a.sessionTokens(s) + a.estimate(p.system || '');
    var max = Number(p.ctx) || 32768;
    var pct = Math.min(100, Math.round(used / max * 100));
    var cls = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');
    box.innerHTML = '<span>上下文 ' + a.fmtTok(used) + ' / ' + a.fmtTok(max) + '</span>'
      + '<span class="bar"><i class="' + cls + '" style="width:' + pct + '%"></i></span>'
      + '<span>' + pct + '%</span><span style="flex:1"></span>'
      + (pct >= 100 ? '<button class="spot" type="button" id="aiCtxFix">超出窗口，点此精简</button>' : '<span>' + (s.messages || []).length + ' 条消息</span>');
    var fix = $('aiCtxFix');
    if (fix) fix.addEventListener('click', function () { trimContext(); });
  }

  function msgHTML(m, idx, a) {
    var fold = (m.content || '').length > 1600 && !m.expanded;
    var body = fold ? a.renderMD((m.content || '').slice(0, 1600)) + '<p style="color:var(--ai-sub)">…</p>' : a.renderMD(m.content || '');
    var mine = m.role === 'user';
    var meta = '';
    if (!mine && m.stats) {
      meta = (m.stats.first ? '首字 ' + secs(m.stats.first) + ' · ' : '') + '耗时 ' + secs(m.stats.ms || 0) + ' · ' + (m.stats.tokens || a.estimate(m.content || '')) + ' tokens';
    }
    var acts = '';
    if (!mine && !m.pending) {
      acts = '<button type="button" data-act="copy">复制</button>'
        + '<button type="button" data-act="regen">重新生成</button>'
        + '<button type="button" data-act="del">删除</button>';
    } else if (mine) {
      acts = '<button type="button" data-act="copy">复制</button>'
        + '<button type="button" data-act="edit">编辑并重发</button>'
        + '<button type="button" data-act="cut">截断至此</button>';
    }
    return '<div class="ai-m ' + (mine ? 'me' : 'them') + '" data-idx="' + idx + '">'
      + '<div class="who"><b>' + (mine ? '我' : '助手') + '</b><span class="mt">' + when(m.at) + '</span>'
      + (m.pending ? '<span>生成中</span>' : '')
      + (meta ? '<span>' + meta + '</span>' : '')
      + '</div>'
      + (m.think ? '<details class="think"' + (m.pending ? ' open' : '') + '><summary>推理过程 · ' + m.think.length + ' 字</summary><div class="tx">' + a.escHTML(m.think) + '</div></details>' : '')
      + '<div class="ai-bubble">' + (m.content ? body : (m.pending ? '<span style="color:var(--ai-sub)">等待首个字符…</span>' : ''))
      + (fold ? '<button class="ai-fold" type="button" data-act="fold">展开全文（共 ' + (m.content || '').length + ' 字）</button>' : '')
      + '</div>'
      + (m.error ? '<div class="ai-err">' + a.escHTML(m.error) + (m.detail ? '<div class="dt">上游返回：' + a.escHTML(String(m.detail).slice(0, 200)) + '</div>' : '') + '<div class="row">'
        + '<button type="button" data-act="retry">重试这一条</button>'
        + (m.code && /key|model|base|quota/.test(m.code) ? '<button type="button" data-act="cfg">打开接口配置</button>' : '')
        + '<button type="button" data-act="del">删除这一条</button></div></div>' : '')
      + (acts ? '<div class="m-acts">' + acts + '</div>' : '')
      + '</div>';
  }

  function scrollBottom(force) {
    var box = $('aiMsgs');
    if (!box) return;
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
    if (force || near) box.scrollTop = box.scrollHeight;
  }

  function renderMessages() {
    var a = A();
    var box = $('aiMsgs');
    if (!box) return;
    var p = a.activeProfile();
    var s = current();
    if (!p) {
      box.innerHTML = '<div class="ai-empty"><b>先配置一个接口</b>'
        + '<ol><li>打开「接口配置」，选服务商预设（DeepSeek、OpenAI、火山方舟、通义、智谱、Moonshot、OpenRouter 或自定义地址）。</li>'
        + '<li>填入该服务商的 API Key 与模型 ID，保存并启用。</li>'
        + '<li>回到本页输入内容发送。密钥留在本机浏览器，换设备需重填。</li></ol>'
        + '<div class="q"><button type="button" id="aiGoCfg">打开接口配置</button></div></div>';
      var g = $('aiGoCfg');
      if (g) g.addEventListener('click', cfgModal);
      return;
    }
    if (!s.messages || !s.messages.length) {
      var tips = a.promptLib().slice(0, 3);
      box.innerHTML = '<div class="ai-empty"><b>' + (p.key ? '新对话' : '还没有密钥') + '</b>'
        + (p.key ? '直接提问，或用下面的模板起步。生成的回复可复制、重新生成或导出为 Markdown。'
          : '接口已选好，还缺 API Key。点下方按钮填密钥；没有密钥时页面不会发出任何请求。')
        + (tips.length ? '<div class="q" style="margin-top:12px">' + tips.map(function (x, i) {
          return '<button type="button" data-p="' + i + '">' + a.escHTML(x.name) + '</button>';
        }).join('') + '</div>' : '')
        + '</div>';
      box.querySelectorAll('button[data-p]').forEach(function (b) {
        b.addEventListener('click', function () {
          var lib = a.promptLib();
          var item = lib[Number(b.getAttribute('data-p'))];
          if (item) insertPrompt(item);
        });
      });
      return;
    }
    box.innerHTML = s.messages.map(function (m, i) { return msgHTML(m, i, a); }).join('');
    decorate();
    scrollBottom(false);
  }

  function decorate() {
    var box = $('aiMsgs');
    if (!box) return;
    box.querySelectorAll('.ai-pre').forEach(function (pre) {
      if (pre.querySelector('.cp')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp';
      b.textContent = '复制';
      b.addEventListener('click', function () {
        var code = pre.querySelector('code');
        copy(code ? code.textContent : '', '代码已复制');
      });
      pre.appendChild(b);
    });
  }

  function bindMessages() {
    var box = $('aiMsgs');
    if (!box || box.__b) return;
    box.__b = 1;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]');
      if (!b) return;
      var node = e.target.closest('.ai-m');
      if (!node) return;
      var idx = Number(node.getAttribute('data-idx'));
      var a = A();
      var s = current();
      var m = s.messages[idx];
      if (!m) return;
      var act = b.getAttribute('data-act');
      if (act === 'copy') { copy(m.content || ''); return; }
      if (act === 'fold') { m.expanded = true; persist(s); renderMessages(); return; }
      if (act === 'cfg') { cfgModal(); return; }
      if (act === 'del') {
        confirmDlg('删除消息', '这一条将从本机会话中移除，其余对话不受影响。', '删除', function () {
          var s2 = current();
          s2.messages.splice(idx, 1);
          s2.updated = Date.now();
          persist(s2);
          render();
        });
        return;
      }
      if (act === 'cut') {
        confirmDlg('截断会话', '保留到这一条为止，后面的 ' + (s.messages.length - idx - 1) + ' 条消息删除。', '截断', function () {
          var s2 = current();
          s2.messages = s2.messages.slice(0, idx + 1);
          s2.updated = Date.now();
          persist(s2);
          render();
        });
        return;
      }
      if (act === 'edit') { startEdit(idx); return; }
      if (act === 'retry' || act === 'regen') {
        var from = m.role === 'assistant' ? idx : idx + 1;
        var s3 = current();
        s3.messages = s3.messages.slice(0, from);
        s3.updated = Date.now();
        persist(s3);
        render();
        run();
      }
    });
  }

  function startEdit(idx) {
    var s = current();
    var m = s.messages[idx];
    if (!m || m.role !== 'user') return;
    state.editing = idx;
    var ta = $('aiInput');
    ta.value = m.content || '';
    ta.focus();
    ta.dispatchEvent(new Event('input'));
    $('aiEditBar').classList.add('on');
    $('aiEditTxt').textContent = '正在编辑第 ' + (idx + 1) + ' 条提问。发送后从这条重新生成，其后的消息会被移除。';
    composerState();
    updateMeta();
  }
  function cancelEdit() {
    state.editing = -1;
    $('aiEditBar').classList.remove('on');
    var ta = $('aiInput');
    ta.value = '';
    ta.dispatchEvent(new Event('input'));
    composerState();
    updateMeta();
  }

  function composerState() {
    var a = A();
    var p = a.activeProfile();
    var ready = !!(p && p.key && p.model);
    var ta = $('aiInput');
    if (!ta) return;
    ta.disabled = !p;
    ta.placeholder = !p ? '先在「接口配置」里配置服务商与密钥'
      : (!p.key ? '缺少 API Key，填入后才能发送' : '输入内容。Enter 发送，Shift+Enter 换行');
    var sendBtn = $('aiSend');
    sendBtn.textContent = state.generating ? '生成中…' : (state.editing >= 0 ? '重发' : '发送');
    sendBtn.disabled = state.generating || !ready;
    $('aiStop').style.display = state.generating ? '' : 'none';
  }

  function updateMeta() {
    var a = A();
    var ta = $('aiInput');
    var box = $('aiMeta');
    if (!ta || !box) return;
    var v = ta.value || '';
    var p = a.activeProfile();
    var n = a.estimate(v);
    var cls = '';
    var tail = '';
    if (p && p.ctx) {
      var used = a.sessionTokens(current()) + n + a.estimate(p.system || '');
      var pct = Math.round(used / Number(p.ctx) * 100);
      if (pct >= 100) { cls = 'over'; tail = ' · 超出上下文窗口'; }
      else if (pct >= 80) { cls = 'warn'; tail = ' · 接近上限'; }
    }
    box.className = 'meta' + (cls ? ' ' + cls : '');
    box.textContent = (v.length ? v.length + ' 字 · 约 ' + n + ' tokens' : '') + tail;
  }

  function send() {
    var a = A();
    if (state.generating) { toast('正在生成，等本次结束或点「停止」'); return; }
    var ta = $('aiInput');
    var text = (ta.value || '').trim();
    if (!text) { ta.focus(); return; }
    var p = a.activeProfile();
    if (!p) { cfgModal(); return; }
    if (!p.key) { toast('没有 API Key，先在「接口配置」填入'); cfgModal(); return; }
    if (!p.model) { toast('没有模型名称，先在「接口配置」填入'); cfgModal(); return; }

    var s = current();
    if (state.editing >= 0) {
      var idx = state.editing;
      s.messages = s.messages.slice(0, idx);
      s.messages.push({ id: a.uid(), role: 'user', content: text, at: Date.now() });
      state.editing = -1;
      $('aiEditBar').classList.remove('on');
    } else {
      s.messages.push({ id: a.uid(), role: 'user', content: text, at: Date.now() });
    }
    if (!s.title) s.title = text.replace(/\s+/g, ' ').slice(0, 24);
    s.updated = Date.now();
    s.profileId = p.id;
    ta.value = '';
    ta.style.height = 'auto';
    persist(s);
    render();
    run();
  }

  function run() {
    var a = A();
    var p = a.activeProfile();
    var s = current();
    state.generating = true;
    state.startedAt = Date.now();
    var holder = { id: a.uid(), role: 'assistant', content: '', think: '', at: Date.now(), pending: true };
    s.messages.push(holder);
    s.updated = Date.now();
    persist(s);
    render();
    var idx = s.messages.length - 1;
    var node = document.querySelector('#aiMsgs .ai-m[data-idx="' + idx + '"]');
    var bubble = node ? node.querySelector('.ai-bubble') : null;

    var lastPaint = 0;
    function paint() {
      var now = Date.now();
      if (now - lastPaint < 70) return;
      lastPaint = now;
      if (!bubble) return;
      bubble.innerHTML = a.renderMD(holder.content) || '<span style="color:var(--ai-sub)">等待首个字符…</span>';
      decorate();
      scrollBottom(false);
    }
    function paintThink() {
      if (!node) return;
      var det = node.querySelector('.think');
      if (!det) {
        det = document.createElement('details');
        det.className = 'think';
        det.open = true;
        det.innerHTML = '<summary>推理过程</summary><div class="tx"></div>';
        node.insertBefore(det, node.querySelector('.ai-bubble'));
      }
      det.querySelector('.tx').textContent = holder.think;
      var sum = det.querySelector('summary');
      if (sum) sum.textContent = '推理过程 · ' + holder.think.length + ' 字';
    }

    var tick = setInterval(function () {
      var el = $('aiStop');
      if (el && state.generating) el.textContent = '停止 · ' + Math.round((Date.now() - state.startedAt) / 1000) + 's';
    }, 1000);

    a.streamChat({
      profile: p,
      messages: s.messages.slice(0, idx).filter(function (m) { return m.role === 'user' || m.role === 'assistant'; }),
      system: p.system,
      maxTokens: p.maxTokens,
      stream: p.stream !== false,
      onDelta: function (piece, all) { holder.content = all; paint(); },
      onThink: function (piece, all) { holder.think = all; paintThink(); },
      onAbort: function (fn) { state.abort = fn; }
    }).then(function (res) {
      clearInterval(tick);
      state.generating = false;
      state.abort = null;
      var s2 = current();
      var i = -1;
      for (var k = s2.messages.length - 1; k >= 0; k--) if (s2.messages[k].id === holder.id) { i = k; break; }
      if (i < 0) { render(); return; }
      var m = s2.messages[i];
      m.pending = false;
      m.content = res.text || m.content || '';
      m.think = res.think || m.think || '';
      m.stats = res.stats;
      if (!res.ok) {
        m.error = a.ERR[res.error] || res.error;
        m.code = res.error;
        m.detail = res.detail || '';
      } else {
        s2.tokens = s2.tokens || { in: 0, out: 0 };
        s2.tokens.out += a.estimate(m.content);
      }
      s2.updated = Date.now();
      persist(s2);
      render();
      if (!res.ok && res.error === 'aborted') toast('已停止生成');
    });
  }

  function sessionMD(s) {
    var a = A();
    var p = a.activeProfile();
    var head = '# ' + (s.title || '对话') + '\n\n'
      + '- 模型：' + ((p && p.model) || '未知') + '\n'
      + '- 导出时间：' + new Date().toLocaleString('zh-CN') + '\n'
      + '- 消息数：' + (s.messages || []).length + '\n\n';
    var body = (s.messages || []).map(function (m) {
      return '## ' + (m.role === 'user' ? '我' : '助手') + '\n\n'
        + (m.think ? '> 推理过程\n>\n> ' + m.think.replace(/\n/g, '\n> ') + '\n\n' : '')
        + (m.content || '') + '\n';
    }).join('\n---\n\n');
    return head + body;
  }
  function saveText(name, text) {
    var n = native();
    if (n && typeof n.saveText === 'function') {
      try { n.saveText(name, text); toast('已保存到下载目录：' + name); return; } catch (e) {}
    }
    var blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1200);
  }
  function exportMD() {
    var s = current();
    if (!s || !(s.messages || []).length) { toast('当前会话没有内容'); return; }
    var name = (s.title || '对话').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40) + '.md';
    saveText(name, sessionMD(s));
  }
  function moreAct(act) {
    var a = A();
    var s = current();
    if (act === 'export') { exportMD(); return; }
    if (act === 'copyall') {
      if (!(s.messages || []).length) { toast('当前会话没有内容'); return; }
      copy(sessionMD(s), '全部对话已复制');
      return;
    }
    if (act === 'trim') { trimContext(); return; }
    if (act === 'data') { dataModal(); return; }
    if (act === 'clear') {
      if (!(s.messages || []).length) { toast('当前会话没有内容'); return; }
      confirmDlg('清空上下文', '当前会话的 ' + s.messages.length + ' 条消息将从本机删除，标题保留。已导出的文件不受影响。', '清空', function () {
        var s2 = current();
        s2.messages = [];
        s2.updated = Date.now();
        persist(s2);
        render();
      });
    }
  }
  function trimContext() {
    var s = current();
    var n = (s.messages || []).length;
    if (n <= 6) { toast('消息已很少，无需精简'); return; }
    confirmDlg('精简上下文', '只保留最近 6 条消息，前面的 ' + (n - 6) + ' 条从本机删除。模型将看不到更早的内容。', '精简', function () {
      var s2 = current();
      s2.messages = s2.messages.slice(-6);
      s2.updated = Date.now();
      persist(s2);
      render();
      toast('已保留最近 6 条');
    });
  }

  function cfgModal() { if (window.TSTAIUI) window.TSTAIUI.cfg(); }
  function promptModal() { if (window.TSTAIUI) window.TSTAIUI.prompts(); }
  function dataModal() { if (window.TSTAIUI) window.TSTAIUI.data(); }
  function confirmDlg(t, x, ok, cb) { if (window.TSTAIUI) window.TSTAIUI.confirm(t, x, ok, cb); }
  function insertPrompt(it) { if (window.TSTAIUI) window.TSTAIUI.insert(it); }

  function render() {
    var a = A();
    if (!a) return;
    ensureSession();
    renderHead();
    renderSessions();
    renderCtx();
    renderMessages();
    composerState();
    updateMeta();
    banner();
    fitBody();
  }

  function fitBody() {
    var sec = document.getElementById('ai');
    if (!sec || !sec.classList.contains('active')) return;
    var body = sec.querySelector('.ai-body');
    if (!body) return;
    var top = body.getBoundingClientRect().top + (window.pageYOffset || 0);
    var minH = window.innerWidth <= 860 ? 340 : 460;
    var h = window.innerHeight - top - 18;
    body.style.height = Math.max(minH, h) + 'px';
  }

  function banner() {
    var box = $('aiOffline');
    if (!box) return;
    box.innerHTML = navigator.onLine ? '' : '<div class="ai-offline">当前设备离线。发送会失败，已输入的草稿保留在本页，恢复网络后可继续。</div>';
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
          try { window.scrollTo(0, 0); } catch (e) {}
          ensureSession();
          render();
          var ta = $('aiInput');
          if (ta && window.innerWidth > 860) ta.focus();
        } else {
          sec.classList.remove('active');
        }
      }
      document.querySelectorAll('[data-nav="ai"]').forEach(function (nb) { nb.classList.toggle('active', pid === 'ai'); });
      document.body.classList.toggle('tst-ai-open', pid === 'ai');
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
      units.push({ page: 'ai', text: 'AI 工具 对话 大模型 自定义 API Key DeepSeek OpenAI 豆包 火山方舟 Kimi 通义 智谱 OpenRouter 提示词 多会话 导出 工作助手', kind: 'AI 工具' });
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

  function embedSetup() {
    if (!embed()) return;
    var st = document.createElement('style');
    st.textContent = ''
      + 'html,body{background:#F8FAF8!important;overflow-x:hidden}'
      + 'body>header,#mainNav,.topbar,body>footer,.site-footer,#axi,#axiWidget,#axiFab,#axiBubble,#axiBody,.axi-fab{display:none!important}'
      + '.notice-ticker,.search-row{display:none!important}'
      + 'section.section{padding-top:0!important}'
      + '#ai{padding:6px 0 0!important;min-height:100vh;display:block!important}'
      + '#ai>.container{padding-left:10px!important;padding-right:10px!important;max-width:none!important}'
      + '#ai .ttl{font-size:15px}'
      + '#ai .ai-head .btn-ghost{padding:5px 10px}'
      + '#ai .ai-body{height:calc(100vh - 108px)}'
      + '@supports(padding:max(0px)){#ai{padding-top:max(6px,env(safe-area-inset-top))!important}#ai .ai-compose{padding-bottom:max(12px,env(safe-area-inset-bottom))}}';
    document.head.appendChild(st);
    document.documentElement.style.background = '#F8FAF8';
  }

  window.TSTAI_PAGE = { current: current, saveText: saveText, toast: toast, render: render, newSession: newSession };

  function boot() {
    try {
      if (state.booted) { nav(); return; }
      state.booted = true;
      embedSetup();
      var sec = shell();
      if (embed()) {
        sec.classList.add('active');
        document.body.classList.add('tst-ai-open', 'tst-ai-embed');
        document.title = TITLE;
      }
      bindSide($('aiSide'));
      bindMessages();
      var ta = $('aiInput');
      ta.addEventListener('input', function () {
        updateMeta();
        this.style.height = 'auto';
        this.style.height = Math.min(200, this.scrollHeight) + 'px';
      });
      ta.addEventListener('keydown', function (e) {
        var touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          if (touch && !e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          send();
        }
        if (e.key === 'Escape' && state.editing >= 0) { e.preventDefault(); cancelEdit(); }
      });
      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          var s = $('aiSearch');
          if (s) { s.focus(); s.select(); }
        }
      });
      window.addEventListener('online', banner);
      window.addEventListener('offline', banner);
      window.addEventListener('resize', function () { fitBody(); scrollBottom(false); });
      window.addEventListener('hashchange', function () { deepLink(); });
      if (!embed()) { nav(); wrap(); search(); }
      render();
      deepLink();
      fitBody();
      setTimeout(fitBody, 120);
      setTimeout(fitBody, 600);
      var n = native();
      if (embed() && n && typeof n.ready === 'function') { try { n.ready(); } catch (e) {} }
    } catch (e) {
      if (window.console) console.error('[TSTAI]', e);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { boot(); if (!embed()) nav(); fitBody(); });
})();