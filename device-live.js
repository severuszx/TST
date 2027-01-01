(function(){
'use strict';
var report = [];
function fmtGB(n){ if(n==null||isNaN(n)) return null; return (Math.round(n*10)/10) + ' GB'; }
function bytes(n){ if(n==null||isNaN(n)) return null; var u=['B','KB','MB','GB','TB'],i=0; while(n>=1024&&i<u.length-1){n/=1024;i++;} return (i>=2?(Math.round(n*100)/100):Math.round(n))+' '+u[i]; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function $(id){ return document.getElementById(id); }
function skeleton(n){ var h=''; for(var i=0;i<n;i++) h+='<div class="dv-sk-row"><i class="dv-sk k"></i><i class="dv-sk v"></i></div>'; return '<div class="dv-skel">'+h+'</div>'; }
function rows(cardId,title,list){
  var c = document.getElementById(cardId); if(!c) return;
  var h = '<h3>'+esc(title)+'</h3>';
  list.forEach(function(it){
    h += '<div class="dv-row"><span class="dv-k">'+esc(it[0])+'</span><span class="dv-v'+(it[2]?' '+it[2]:'')+'" data-k="'+esc(it[0])+'">'+esc(it[1])+'</span></div>';
  });
  c.innerHTML = h;
  c.removeAttribute('data-pending');
  report = report.filter(function(r){ return r.card !== cardId; });
  list.forEach(function(it){ report.push({card:cardId,k:it[0],v:it[1]}); });
}

function parseUA(){
  var ua = navigator.userAgent || '';
  var out = {ua:ua, browser:'浏览器未提供', os:'浏览器未提供', model:'浏览器未提供', arch:'浏览器未提供', bits:'浏览器未提供', platform:''};
  var m;
  if(/Edg\//.test(ua)) out.browser = 'Edge ' + ((/Edg\/([\d.]+)/.exec(ua)||[])[1]||'');
  else if(/OPR\//.test(ua)) out.browser = 'Opera ' + ((/OPR\/([\d.]+)/.exec(ua)||[])[1]||'');
  else if(/Firefox\//.test(ua)) out.browser = 'Firefox ' + ((/Firefox\/([\d.]+)/.exec(ua)||[])[1]||'');
  else if(/Chrome\//.test(ua)) out.browser = 'Chrome ' + ((/Chrome\/([\d.]+)/.exec(ua)||[])[1]||'');
  else if(/Version\/[\d.]+.*Safari\//.test(ua)) out.browser = 'Safari ' + ((/Version\/([\d.]+)/.exec(ua)||[])[1]||'');
  if(/Windows NT 10\.0/.test(ua)) out.os = 'Windows 10/11';
  else if(/Windows NT 6\.3/.test(ua)) out.os = 'Windows 8.1';
  else if(/Windows NT 6\.1/.test(ua)) out.os = 'Windows 7';
  else if(/Android/.test(ua)) out.os = 'Android ' + ((/Android\s([\d.]+)/.exec(ua)||[])[1]||'');
  else if(/iPhone|iPad|iPod/.test(ua)) { m=/OS (\d+[_\d]*) like Mac OS X/.exec(ua); out.os = 'iOS ' + (m?m[1].replace(/_/g,'.'):''); }
  else if(/Mac OS X/.test(ua)) { m=/Mac OS X ([\d_]+)/.exec(ua); out.os = 'macOS ' + (m?m[1].replace(/_/g,'.'):''); }
  else if(/CrOS/.test(ua)) out.os = 'ChromeOS';
  else if(/Linux/.test(ua)) out.os = 'Linux';
  if(/Android/.test(ua)) {
    m=/Android [\d.]+;\s*([^;)]+?)(?:\s+Build\/|\))/.exec(ua);
    if(m && !/^(wv|K|Mobile)$/.test(m[1].trim())) out.model = m[1].trim();
    if(/aarch64|arm64/i.test(ua)) out.arch='ARM64';
    else if(/arm/i.test(ua)) out.arch='ARM';
  } else if(/iPhone/.test(ua)) out.model = 'iPhone';
  else if(/iPad/.test(ua)) out.model = 'iPad';
  else if(/Windows/.test(ua)) {
    out.model = 'Windows 桌面设备';
    if(/Win64|WOW64|x64/i.test(ua)) out.arch='x86_64';
  } else if(/Macintosh/.test(ua)) { out.model='Mac'; out.arch='x86_64 或 ARM64'; }
  if(navigator.platform) out.platform = navigator.platform;
  return out;
}

function highEntropy(){
  if(!navigator.userAgentData || !navigator.userAgentData.getHighEntropyValues) return Promise.resolve(null);
  try {
    return navigator.userAgentData.getHighEntropyValues(['model','architecture','bitness','platform','platformVersion','uaFullVersion','fullVersionList'])
      .catch(function(){ return null; });
  } catch(e){ return Promise.resolve(null); }
}

function gpuInfo(){
  var res = {renderer:'浏览器未提供', vendor:'浏览器未提供', webgl2:false, webgl:false, maxTex:''};
  try {
    var c = document.createElement('canvas');
    var gl2 = c.getContext('webgl2');
    res.webgl2 = !!gl2;
    var gl = gl2 || c.getContext('webgl') || c.getContext('experimental-webgl');
    res.webgl = !!gl;
    if(!gl) return res;
    var ext = gl.getExtension('WEBGL_debug_renderer_info');
    if(ext){
      var r = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      var v = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL);
      if(r) res.renderer = String(r);
      if(v) res.vendor = String(v);
    } else {
      var r2 = gl.getParameter(gl.RENDERER);
      var v2 = gl.getParameter(gl.VENDOR);
      if(r2) res.renderer = String(r2);
      if(v2) res.vendor = String(v2);
    }
    var mt = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if(mt) res.maxTex = mt + ' px';
    var lose = gl.getExtension('WEBGL_lose_context');
    if(lose) lose.loseContext();
  } catch(e){}
  return res;
}

function gpuWeb(){
  if(!navigator.gpu || !navigator.gpu.requestAdapter) return Promise.resolve(null);
  return navigator.gpu.requestAdapter().then(function(ad){
    if(!ad) return null;
    var info = ad.info || {};
    return {
      vendor: info.vendor || '',
      architecture: info.architecture || '',
      device: info.device || '',
      description: info.description || ''
    };
  }).catch(function(){ return null; });
}

function battery(){
  if(!navigator.getBattery) return Promise.resolve(null);
  return navigator.getBattery().then(function(b){
    return { level: Math.round((b.level||0)*100), charging: b.charging, chargingTime: b.chargingTime, dischargingTime: b.dischargingTime };
  }).catch(function(){ return null; });
}

function storage(){
  if(!navigator.storage || !navigator.storage.estimate) return Promise.resolve(null);
  return navigator.storage.estimate().then(function(e){ return { quota:e.quota, usage:e.usage }; }).catch(function(){ return null; });
}

function persisted(){
  if(!navigator.storage || !navigator.storage.persisted) return Promise.resolve(null);
  return navigator.storage.persisted().then(function(v){ return v; }).catch(function(){ return null; });
}

function refreshRate(){
  return new Promise(function(resolve){
    var times = [], start = 0;
    function tick(t){
      if(!start) start = t;
      times.push(t);
      if(t - start < 650){ requestAnimationFrame(tick); }
      else {
        var n = times.length - 1;
        var hz = n > 0 ? Math.round(n * 1000 / (times[n] - times[0])) : 0;
        var common = [30,50,60,75,90,120,144,165,240];
        var near = common[0];
        for(var i=0;i<common.length;i++){ if(Math.abs(common[i]-hz) < Math.abs(near-hz)) near = common[i]; }
        resolve(hz ? { raw: hz, near: near } : null);
      }
    }
    try { requestAnimationFrame(tick); } catch(e){ resolve(null); }
  });
}

function toast(t){
  var el = $('dvToast'); if(!el) return;
  el.textContent = t; el.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(function(){ el.classList.remove('on'); }, 1800);
}

function collect(){
  var ua = parseUA();
  ['card-cpu','card-mem','card-storage','card-gpu','card-net','card-feat'].forEach(function(id){ var c=$(id); if(c) c.setAttribute('data-pending','1'); });

  var gpu = gpuInfo();
  var cores = navigator.hardwareConcurrency || null;
  var memGB = (typeof navigator.deviceMemory === 'number') ? navigator.deviceMemory : null;
  var jsHeap = (performance && performance.memory && performance.memory.jsHeapSizeLimit) ? performance.memory.jsHeapSizeLimit : null;
  var dpr = window.devicePixelRatio || 1;
  var touch = navigator.maxTouchPoints || 0;
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;

  highEntropy().then(function(he){
    var model = ua.model;
    if(he && he.model && he.model !== '' && /Android/.test(ua.ua)) model = he.model;
    var arch = ua.arch, bits = ua.bits;
    if(he && he.architecture && he.architecture !== ''){ arch = he.architecture; if(he.bitness) bits = he.bitness; }
    var os = ua.os;
    if(he && he.platform){
      var pv = he.platformVersion || '';
      if(he.platform === 'Android' && pv) os = 'Android ' + pv.split('.')[0];
      if(he.platform === 'Windows' && pv){ var major = parseInt(pv.split('.')[0],10); if(major >= 13) os = 'Windows 11'; else if(major >= 1) os = 'Windows 10'; }
    }
    var browser = ua.browser;
    if(he && he.uaFullVersion){
      var name = browser.split(' ')[0];
      if(name && name !== '浏览器未提供') browser = name + ' ' + he.uaFullVersion;
    }
    var type = /Android|iPhone|iPad|iPod|Mobile/.test(ua.ua) ? (touch > 1 ? '触屏移动设备' : '移动设备') : (touch > 1 ? '触屏桌面设备' : '桌面设备');

    rows('card-overview','设备与系统',[
      ['设备类型', type],
      ['设备型号', model || '浏览器未提供', model ? '' : 'blank'],
      ['操作系统', os || '浏览器未提供', os ? '' : 'blank'],
      ['架构 / 位数', (arch && arch !== '浏览器未提供' ? arch : '浏览器未提供') + (bits && bits !== '浏览器未提供' ? ' · ' + bits + ' 位' : ''), (arch && arch !== '浏览器未提供') ? '' : 'blank'],
      ['浏览器', browser || '浏览器未提供'],
      ['平台标识', ua.platform || '浏览器未提供', ua.platform ? '' : 'blank']
    ]);
    var sub = $('sub'); if(sub) sub.textContent = [type, model && model !== '浏览器未提供' ? model : '', os].filter(Boolean).join(' · ');

    rows('card-cpu','处理器',[
      ['逻辑核心数', cores ? cores + ' 线程' : '浏览器未提供', cores ? '' : 'blank'],
      ['架构', (he && he.architecture) ? (he.architecture + (he.bitness ? ' · ' + he.bitness + ' 位' : '')) : (ua.arch !== '浏览器未提供' ? ua.arch : '浏览器未提供'), (he && he.architecture) || ua.arch !== '浏览器未提供' ? '' : 'blank'],
      ['CPU 型号', '浏览器未提供', 'blank'],
      ['设备内存', memGB ? '约 ' + memGB + ' GB（浏览器上限 8 GB）' : '浏览器未提供', memGB ? '' : 'blank']
    ]);

    rows('card-mem','内存',[
      ['设备内存', memGB ? '约 ' + memGB + ' GB' : '浏览器未提供', memGB ? '' : 'blank'],
      ['浏览器堆上限', jsHeap ? bytes(jsHeap) : '浏览器未提供', jsHeap ? '' : 'blank'],
      ['已用堆内存', (performance && performance.memory && performance.memory.usedJSHeapSize) ? bytes(performance.memory.usedJSHeapSize) : '浏览器未提供', (performance && performance.memory) ? '' : 'blank'],
      ['内存类型 / 频率', '浏览器未提供', 'blank']
    ]);

    Promise.all([storage(), persisted(), refreshRate()]).then(function(arr){
      var st = arr[0], per = arr[1], rr = arr[2];
      if(st && st.quota != null){
        var left = Math.max(0, (st.quota||0) - (st.usage||0));
        rows('card-storage','存储',[
          ['存储配额', fmtGB((st.quota||0)/1073741824) || bytes(st.quota), ''],
          ['已用空间', bytes(st.usage||0), ''],
          ['剩余配额', fmtGB(left/1073741824) || bytes(left), ''],
          ['持久化存储', per == null ? '浏览器未提供' : (per ? '已授权' : '未授权（浏览器可清理）'), per == null ? 'blank' : ''],
          ['硬盘总容量', '浏览器未提供', 'blank']
        ]);
      } else {
        rows('card-storage','存储',[
          ['存储配额', '浏览器未提供', 'blank'],
          ['已用空间', '浏览器未提供', 'blank'],
          ['剩余配额', '浏览器未提供', 'blank'],
          ['持久化存储', '浏览器未提供', 'blank'],
          ['硬盘总容量', '浏览器未提供', 'blank']
        ]);
      }
      rows('card-screen','屏幕',[
        ['屏幕分辨率', screen.width + ' × ' + screen.height + ' px'],
        ['窗口视口', window.innerWidth + ' × ' + window.innerHeight + ' px'],
        ['像素比', dpr + '×'],
        ['色深', (screen.colorDepth || 0) + ' 位'],
        ['刷新率估算', rr ? ('约 ' + rr.near + ' Hz（实测 ' + rr.raw + ' Hz）') : '浏览器未提供', rr ? '' : 'blank'],
        ['触控点数', touch ? touch + ' 点' : '0（非触控）']
      ]);
    });

    Promise.all([gpuWeb(), battery()]).then(function(arr){
      var gw = arr[0], bat = arr[1];
      var gRows = [
        ['显卡渲染器', gpu.renderer || '浏览器未提供', gpu.renderer && gpu.renderer !== '浏览器未提供' ? '' : 'blank'],
        ['显卡厂商', gpu.vendor || '浏览器未提供', gpu.vendor && gpu.vendor !== '浏览器未提供' ? '' : 'blank']
      ];
      if(gw && (gw.description || gw.vendor || gw.architecture)){
        gRows.push(['WebGPU 适配器', [gw.description, gw.vendor, gw.architecture].filter(Boolean).join(' · '), '']);
      } else {
        gRows.push(['WebGPU 适配器', '浏览器未提供', 'blank']);
      }
      gRows.push(['WebGL / WebGL2', (gpu.webgl ? '支持' : '不支持') + ' / ' + (gpu.webgl2 ? '支持' : '不支持'), gpu.webgl ? '' : 'bad']);
      gRows.push(['最大纹理尺寸', gpu.maxTex || '浏览器未提供', gpu.maxTex ? '' : 'blank']);
      rows('card-gpu','显卡', gRows);

      function fmtDur(s){ if(s == null || s === Infinity || isNaN(s)) return '未知'; if(s === 0) return '0 分钟'; var m = Math.round(s/60); return m >= 60 ? (Math.floor(m/60) + ' 小时 ' + (m%60) + ' 分钟') : (m + ' 分钟'); }
      var nRows = [
        ['在线状态', navigator.onLine ? '在线' : '离线', navigator.onLine ? '' : 'bad'],
        ['连接类型', conn && conn.effectiveType ? conn.effectiveType.toUpperCase() : '浏览器未提供', conn ? '' : 'blank'],
        ['下行估算', conn && conn.downlink != null ? conn.downlink + ' Mbps' : '浏览器未提供', conn ? '' : 'blank'],
        ['往返延迟', conn && conn.rtt != null ? conn.rtt + ' ms' : '浏览器未提供', conn ? '' : 'blank'],
        ['电池电量', bat ? (bat.level + '%') + (bat.charging ? ' · 充电中' : '') : '浏览器未提供', bat ? '' : 'blank'],
        ['预计可用时间', bat ? (bat.charging ? '充电中' : fmtDur(bat.dischargingTime)) : '浏览器未提供', bat ? '' : 'blank']
      ];
      rows('card-net','网络与电池', nRows);

      var feats = [];
      function has(name, ok){ feats.push([name, !!ok]); }
      has('WebGL2', gpu.webgl2);
      has('WebGPU', !!(navigator.gpu));
      has('WebAssembly', typeof WebAssembly === 'object');
      has('Service Worker', 'serviceWorker' in navigator);
      has('剪贴板 API', !!(navigator.clipboard && navigator.clipboard.writeText));
      has('本地存储', (function(){ try { localStorage.setItem('__t','1'); localStorage.removeItem('__t'); return true; } catch(e){ return false; } })());
      has('触屏输入', touch > 0);
      has('蓝牙', !!(navigator.bluetooth));
      has('震动', !!(navigator.vibrate));
      has('设备方向', !!window.DeviceOrientationEvent);
      var fh = '<h3>浏览器能力</h3><div class="dv-tags">';
      feats.forEach(function(f){ fh += '<span class="dv-tag ' + (f[1] ? 'ok' : 'no') + '">' + esc(f[0]) + ' · ' + (f[1] ? '支持' : '不支持') + '</span>'; });
      fh += '</div>';
      var fc = $('card-feat'); if(fc){ fc.innerHTML = fh; fc.removeAttribute('data-pending'); report = report.filter(function(r){ return r.card !== 'card-feat'; }); feats.forEach(function(f){ report.push({card:'card-feat',k:f[0],v:f[1]?'支持':'不支持'}); }); }
    });
  });
}

function reportText(){
  var map = { 'card-overview':'设备与系统','card-cpu':'处理器','card-mem':'内存','card-storage':'存储','card-gpu':'显卡','card-screen':'屏幕','card-net':'网络与电池','card-feat':'浏览器能力' };
  var lines = ['TST 设备检测', '时间：' + new Date().toLocaleString('zh-CN')];
  var order = ['card-overview','card-cpu','card-mem','card-storage','card-gpu','card-screen','card-net','card-feat'];
  order.forEach(function(id){
    var items = report.filter(function(r){ return r.card === id; });
    if(!items.length) return;
    lines.push('', '【' + map[id] + '】');
    items.forEach(function(r){ lines.push(r.k + '：' + r.v); });
  });
  lines.push('', '浏览器 UA：' + navigator.userAgent);
  return lines.join('\n');
}

function copyAll(){
  var text = reportText();
  function done(){ toast('检测结果已复制'); }
  function fallback(){
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy'); document.body.removeChild(ta);
      if(ok) done(); else toast('复制失败，请长按选择文本');
    } catch(e){ toast('复制失败，请长按选择文本'); }
  }
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fallback); }
  else fallback();
}

function start(){
  var msg = $('msg'); if(msg){ msg.textContent=''; msg.className='dv-msg'; }
  report = [];
  var sk = document.querySelectorAll('.dv-grid .dv-skel');
  Array.prototype.forEach.call(sk, function(s){
    var n = parseInt(s.getAttribute('data-skel') || '3', 10);
    s.outerHTML = skeleton(n);
  });
  try { collect(); } catch(e){ if(msg){ msg.className='dv-msg bad'; msg.textContent='设备检测失败：' + (e && e.message ? e.message : '脚本异常') + '。刷新页面后重试。'; } }
}

$('copyAll').addEventListener('click', copyAll);
$('again').addEventListener('click', start);
window.addEventListener('online', function(){ if($('card-net') && $('card-net').getAttribute('data-pending')) start(); });
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

function initTheme(){
  var root = document.documentElement;
  function state(){ try { var v = localStorage.getItem('tst-theme'); return (v==='light'||v==='dark')?v:'light'; } catch(e){ return 'light'; } }
  function apply(){ root.setAttribute('data-theme', state()); }
  apply();
  var b = document.getElementById('themeToggle');
  if(b) b.addEventListener('click', function(){
    var cur = state();
    var next = cur === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('tst-theme', next); } catch(e){}
    apply();
  });
}
initTheme();
})();
