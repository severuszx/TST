export async function onRequest(context) {
  const url = new URL(context.request.url);
  const asset = await context.env.ASSETS.fetch(new Request(new URL('/admin.html', url).toString(), context.request));
  const ct = asset.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return asset;
  let html = await asset.text();
  if (html.includes('id="tstPluginPanelBtn"')) return asset;
  const inject = `<style>
#tstPluginPanelBtn{position:fixed;right:18px;bottom:18px;z-index:9999;padding:10px 16px;border:0;border-radius:10px;background:#52525b;color:#fff;font:600 14px system-ui;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.2)}
#tstPluginMask{position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.55);display:none;align-items:center;justify-content:center;padding:20px}
#tstPluginMask.on{display:flex}
#tstPluginBox{width:100%;max-width:640px;max-height:82vh;overflow:auto;background:#fff;color:#1f2937;border-radius:14px;padding:22px;font:14px/1.7 system-ui;box-shadow:0 18px 50px rgba(0,0,0,.3)}
#tstPluginBox h3{margin:0 0 14px;font-size:20px}
#tstPluginBox .grp{border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:0 0 12px}
#tstPluginBox .grp b{display:block;margin-bottom:8px}
#tstPluginBox label{display:flex;align-items:center;gap:8px;margin:6px 0}
#tstPluginBox input[type=text],#tstPluginBox input[type=number],#tstPluginBox select,#tstPluginBox textarea{width:100%;padding:8px 10px;border:1px solid #d7dce5;border-radius:7px;font:13px system-ui;background:#fff;color:#1f2937}
#tstPluginBox textarea{min-height:110px;resize:vertical}
#tstPluginBox .sub{color:#64748b;font-size:12px;margin:4px 0 8px}
#tstPluginBox .act{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}
#tstPluginBox button{padding:9px 16px;border-radius:8px;border:1px solid #d7dce5;background:#f3f5f8;cursor:pointer;font:600 13px system-ui}
#tstPluginBox button.pri{background:#52525b;color:#fff;border-color:#52525b}
</style>
<button id="tstPluginPanelBtn" type="button">插件面板</button>
<div id="tstPluginMask"><div id="tstPluginBox">
<h3>插件面板</h3>
<div class="sub">修改后插件约 60 秒内自动拉取，不用重启服务器。</div>
<div class="grp"><b>Tab 列表</b>
<label><input type="checkbox" id="pcTabOn"> 启用</label>
<div class="sub">顶部文字</div><input type="text" id="pcTabHead">
<div class="sub">底部文字</div><input type="text" id="pcTabFoot">
<div class="sub">公告，一行一条</div><textarea id="pcTabAnn"></textarea>
</div>
<div class="grp"><b>侧边栏计分板</b>
<label><input type="checkbox" id="pcBoardOn"> 启用</label>
<div class="sub">标题</div><input type="text" id="pcBoardTitle">
<div class="sub">内容，一行一条，留空行就是空行</div><textarea id="pcBoardLines" style="min-height:160px"></textarea>
</div>
<div class="grp"><b>Boss 栏</b>
<label><input type="checkbox" id="pcBarOn"> 启用</label>
<div class="sub">标题</div><input type="text" id="pcBarTitle">
<div class="sub">倒计时秒数 / 颜色 / 样式</div>
<div style="display:flex;gap:8px"><input type="number" id="pcBarSec" style="width:120px">
<select id="pcBarColor"><option>RED</option><option>PINK</option><option>BLUE</option><option>GREEN</option><option>YELLOW</option><option>PURPLE</option><option>WHITE</option></select>
<select id="pcBarStyle"><option>SOLID</option><option>SEGMENTED_6</option><option>SEGMENTED_10</option><option>SEGMENTED_12</option><option>SEGMENTED_20</option></select></div>
</div>
<div class="act"><button type="button" id="pcCancel">关闭</button><button type="button" class="pri" id="pcSave">保存</button></div>
<div class="sub" id="pcMsg"></div>
</div></div>
<script>
(function(){
var btn=document.getElementById('tstPluginPanelBtn'),mask=document.getElementById('tstPluginMask');
function tk(){try{return localStorage.getItem('tst_token')||'';}catch(e){return '';}}
function q(id){return document.getElementById(id);}
function lines(el){return String(el.value||'').split(/\\r?\\n/).map(function(x){return x;});}
function open(){mask.classList.add('on');q('pcMsg').textContent='读取中…';
 fetch('/api/plugin/config?server=theslowtide',{headers:{'Authorization':'Bearer '+tk()},cache:'no-store'}).then(function(r){if(r.status===403)throw new Error('没有管理员权限');return r.json();}).then(function(c){
  c=c&&c.config||c||{};var t=c.tab||{},s=c.scoreboard||{},b=c.bossbar||{};
  q('pcTabOn').checked=t.enabled!==false;q('pcTabHead').value=t.header||'';q('pcTabFoot').value=t.footer||'';q('pcTabAnn').value=(t.announcements||[]).join('\\n');
  q('pcBoardOn').checked=s.enabled!==false;q('pcBoardTitle').value=s.title||'';q('pcBoardLines').value=(s.lines||[]).join('\\n');
  q('pcBarOn').checked=!!b.enabled;q('pcBarTitle').value=b.title||'';q('pcBarSec').value=b.seconds||600;q('pcBarColor').value=b.color||'RED';q('pcBarStyle').value=b.style||'SOLID';
  q('pcMsg').textContent='';
 }).catch(function(e){q('pcMsg').textContent=String(e.message||e);});}
function close(){mask.classList.remove('on');}
function save(){q('pcMsg').textContent='保存中…';
 var cfg={tab:{enabled:q('pcTabOn').checked,header:q('pcTabHead').value,footer:q('pcTabFoot').value,announcements:lines(q('pcTabAnn'))},
 scoreboard:{enabled:q('pcBoardOn').checked,title:q('pcBoardTitle').value,lines:lines(q('pcBoardLines'))},
 bossbar:{enabled:q('pcBarOn').checked,title:q('pcBarTitle').value,seconds:Math.max(10,Number(q('pcBarSec').value)||600),color:q('pcBarColor').value,style:q('pcBarStyle').value}};
 fetch('/api/plugin/config',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk()},body:JSON.stringify({server:'theslowtide',config:cfg})}).then(function(r){return r.json();}).then(function(d){
  q('pcMsg').textContent=d&&d.ok?'已保存，插件约 60 秒内生效':'保存失败：'+((d&&d.error)||'未知');}).catch(function(e){q('pcMsg').textContent=String(e.message||e);});}
btn.onclick=open;q('pcCancel').onclick=close;q('pcSave').onclick=save;mask.onclick=function(e){if(e.target===mask)close();};
})();
</script>`;
  html = html.replace('</body>', inject + '</body>');
  const h = new Headers(asset.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(html, { status: asset.status, headers: h });
}
