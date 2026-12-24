

var ECO_ITEMS=[
{c:'特殊',n:'称号 The Slow Tide',b:200000,s:null,note:'永久限购1'},
{c:'末地三神器',n:'末影统治者',b:192,s:96,note:'每日限购3'},
{c:'末地三神器',n:'末影超越者',b:384,s:192,note:'每日限购3'},
{c:'末地三神器',n:'末影指挥者',b:576,s:288,note:'每日限购3'},
{c:'稀有战利品',n:'绿宝石',b:8,s:1.2,note:'永久限购50'},
{c:'附魔书',n:'附魔书 冲击II',b:32,s:9.6,note:'每日限购1'},
{c:'附魔书',n:'附魔书 引雷',b:40,s:16,note:'每日限购1'},
{c:'附魔书',n:'附魔书 海之眷顾III',b:32,s:9.6,note:'每日限购1'},
{c:'附魔书',n:'附魔书 冰霜行者II',b:32,s:9.6,note:'每日限购1'},
{c:'附魔书',n:'附魔书 经验修补',b:65,s:24,note:'每日限购1'},
{c:'附魔书',n:'附魔书 无限',b:36,s:9,note:'每日限购1'},
{c:'附魔书',n:'附魔书 耐久III',b:36,s:11.2,note:'每日限购1'},
{c:'附魔书',n:'附魔书 效率V',b:40,s:12.8,note:'每日限购1'},
{c:'附魔书',n:'附魔书 锋利V',b:44,s:14.4,note:'每日限购1'},
{c:'附魔书',n:'附魔书 保护IV',b:48,s:16,note:'每日限购1'},
{c:'稀有战利品',n:'蜘蛛眼',b:1.6,s:0.2,note:'每日限购32'},
{c:'稀有战利品',n:'恶魂之泪',b:9.6,s:5.6,note:'每日限购4'},
{c:'稀有战利品',n:'海洋之心',b:22.4,s:12.8,note:'每日限购8'},
{c:'稀有战利品',n:'凋灵骷髅模型',b:null,s:30,note:'每日限购0'},
{c:'合成半成品&原材料',n:'海晶砂粒',b:11.2,s:0.64,note:'每日限购16'},
{c:'合成半成品&原材料',n:'海晶碎片',b:12.8,s:0.96,note:'每日限购16'},
{c:'合成半成品&原材料',n:'书',b:6.4,s:0.8,note:'每日限购64'},
{c:'合成半成品&原材料',n:'纸',b:6.4,s:0.4,note:'每日限购128'},
{c:'合成半成品&原材料',n:'铁桶',b:9.6,s:2.4,note:'每日限购16'},
{c:'合成半成品&原材料',n:'玻璃',b:2.4,s:0.2,note:'每日限购128'},
{c:'末地资源',n:'潜影壳',b:11.2,s:5.6,note:'每日限购8'},
{c:'末地资源',n:'龙息',b:12.8,s:6.4,note:'每日限购4'},
{c:'末地资源',n:'紫珀块',b:7.2,s:1.6,note:'每日限购64'},
{c:'末地资源',n:'末影之眼',b:8,s:4,note:'每日限购12'},
{c:'末地资源',n:'末影珍珠',b:7.2,s:1.6,note:'每日限购24'},
{c:'下界资源',n:'远古残骸',b:22.4,s:11.2,note:'每日限购4'},
{c:'下界资源',n:'岩浆膏',b:5.6,s:0.48,note:'每日限购16'},
{c:'下界资源',n:'烈焰棒',b:3.2,s:0.48,note:'每日限购16'},
{c:'下界资源',n:'下界石英',b:4,s:0.32,note:'每日限购96'},
{c:'下界资源',n:'下界岩',b:0.8,s:0.08,note:'不限购'},
{c:'养殖产物',n:'蜂蜜瓶',b:2.4,s:0.32,note:'每日限购48'},
{c:'养殖产物',n:'白色羊毛',b:1.2,s:0.16,note:'每日限购128'},
{c:'养殖产物',n:'生鸡肉',b:0.8,s:0.08,note:'每日限购128'},
{c:'养殖产物',n:'生猪排',b:0.96,s:0.08,note:'每日限购128'},
{c:'养殖产物',n:'生牛肉',b:0.96,s:0.08,note:'每日限购128'},
{c:'农业种植产物',n:'小麦',b:0.64,s:0.2,note:'每周限购256'},
{c:'农业种植产物',n:'西瓜',b:0.64,s:0.2,note:'每周限购192'},
{c:'农业种植产物',n:'南瓜',b:0.64,s:0.2,note:'每周限购192'},
{c:'农业种植产物',n:'甘蔗',b:0.64,s:0.2,note:'每周限购192'},
{c:'农业种植产物',n:'甜菜根',b:0.64,s:0.2,note:'每周限购256'},
{c:'农业种植产物',n:'胡萝卜',b:0.64,s:0.2,note:'每周限购256'},
{c:'农业种植产物',n:'马铃薯',b:0.64,s:0.2,note:'每周限购256'},
{c:'原木&矿物',n:'铁锭',b:3.2,s:1.2,note:'每周限购128'},
{c:'原木&矿物',n:'黑曜石',b:12.8,s:4.8,note:'每周限购32'},
{c:'原木&矿物',n:'钻石',b:40,s:14,note:'每周限购8'},
{c:'原木&矿物',n:'红石粉',b:4,s:0.48,note:'每周限购64'},
{c:'原木&矿物',n:'青金石',b:4.8,s:0.64,note:'每周限购32'},
{c:'原木&矿物',n:'金锭',b:5.6,s:1.5,note:'每周限购64'},
{c:'原木&矿物',n:'煤炭',b:1.2,s:0.5,note:'每周限购384'},
{c:'原木&矿物',n:'云杉原木',b:1.2,s:0.25,note:'每周限购512'},
{c:'原木&矿物',n:'白桦原木',b:1.2,s:0.25,note:'每周限购512'},
{c:'原木&矿物',n:'橡木原木',b:1.2,s:0.25,note:'每周限购512'}
];
function ecoFmt(n){ if(n==null||isNaN(n)) return '—'; return Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2}); }
function ecoDL(){
  var h='';
  for(var i=0;i<ECO_ITEMS.length;i++){ h+='<option value="'+ecoEsc(ECO_ITEMS[i].n)+'">'; }
  return h;
}
var ECO_USER=[];
try{ ECO_USER=JSON.parse(localStorage.getItem('tst_eco_user')||'[]'); }catch(e){ ECO_USER=[]; }
function ecoSaveUser(){ try{ localStorage.setItem('tst_eco_user',JSON.stringify(ECO_USER)); }catch(e){} }
function ecoFind(nm){
  var s=String(nm==null?'':nm).trim().toLowerCase().replace(/\s+/g,'');
  if(!s) return null;
  var i,it;
  for(i=0;i<ECO_USER.length;i++){ it=ECO_USER[i]; if(String(it.n).toLowerCase().replace(/\s+/g,'')===s) return it; }
  for(i=0;i<ECO_ITEMS.length;i++){ it=ECO_ITEMS[i]; if(String(it.n).toLowerCase().replace(/\s+/g,'')===s) return it; }
  for(i=0;i<ECO_USER.length;i++){ it=ECO_USER[i]; if(String(it.n).toLowerCase().replace(/\s+/g,'').indexOf(s)>=0) return it; }
  for(i=0;i<ECO_ITEMS.length;i++){ it=ECO_ITEMS[i]; if(String(it.n).toLowerCase().replace(/\s+/g,'').indexOf(s)>=0) return it; }
  return null;
}
function ecoEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

var ecoSG=null;
function ecoHideSG(){ if(ecoSG) ecoSG.style.display='none'; }
function ecoShowSG(inp,full){
  if(!ecoSG){ ecoSG=document.createElement('div'); ecoSG.className='eco-suggest'; document.body.appendChild(ecoSG); }
  var s=String(inp.value||'').trim().toLowerCase().replace(/\s+/g,'');
  if(!s&&!full){ ecoHideSG(); return; }
  var list=[], i, it, nm, x;
  function mk(it,tag){ return {n:it.n,p:(it.s!=null?'回收 '+ecoFmt(it.s):'买 '+ecoFmt(it.b)),tag:tag||it.c||''}; }
  if(full&&!s){
    for(i=0;i<ECO_USER.length;i++){ it=ECO_USER[i]; list.push(mk(it,'自定义')); }
    for(i=0;i<ECO_ITEMS.length;i++){ it=ECO_ITEMS[i]; list.push(mk(it,'')); }
  } else {
    for(i=0;i<ECO_USER.length;i++){ it=ECO_USER[i]; nm=String(it.n).toLowerCase().replace(/\s+/g,''); if(nm===s) list.push(mk(it,'自定义')); }
    for(i=0;i<ECO_ITEMS.length;i++){ it=ECO_ITEMS[i]; nm=String(it.n).toLowerCase().replace(/\s+/g,''); if(nm===s) list.push(mk(it,'')); }
    if(full||!list.length){
      for(i=0;i<ECO_USER.length;i++){ it=ECO_USER[i]; nm=String(it.n).toLowerCase().replace(/\s+/g,''); if(nm.indexOf(s)>=0) list.push(mk(it,'自定义')); }
      for(i=0;i<ECO_ITEMS.length;i++){ it=ECO_ITEMS[i]; nm=String(it.n).toLowerCase().replace(/\s+/g,''); if(nm.indexOf(s)>=0) list.push(mk(it,'')); }
    }
  }
  if(!list.length){ ecoSG.innerHTML='<div class="es-empty">无匹配物品，可自行填写单价</div>'; }
  else{
    var max=full?list.length:10;
    var html='';
    for(i=0;i<list.length&&i<max;i++){ x=list[i];
      html+='<div class="es-item" data-v="'+ecoEsc(x.n)+'"><span class="es-name">'+ecoEsc(x.n)+(x.tag?' <span class="eco-tag">'+ecoEsc(x.tag)+'</span>':'')+'</span><span class="es-price">'+ecoEsc(x.p)+'</span></div>';
    }
    if(full&&list.length>max) html+='<div class="es-empty">共 '+list.length+' 项，继续输入可筛选</div>';
    ecoSG.innerHTML=html;
    ecoSG.onclick=function(ev){ var it2=ev.target.closest('.es-item'); if(!it2) return; inp.value=it2.getAttribute('data-v'); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.focus(); ecoHideSG(); };
  }
  var r=inp.getBoundingClientRect();
  ecoSG.style.display='block';
  ecoSG.style.top=Math.round(r.bottom+window.scrollY+4)+'px';
  ecoSG.style.left=Math.round(r.left+window.scrollX)+'px';
  ecoSG.style.width=Math.max(r.width,240)+'px';
}
(function(){
  document.addEventListener('input',function(e){
    var t=e.target;
    if(!t||t.tagName!=='INPUT') return;
    var free=(t.getAttribute('data-aname')!==null)||t.id==='ecoBbuy'||t.id==='ecoBsell'||t.id==='ecoTitem'||t.id==='ecoUname';
    if(free) ecoShowSG(t);
  });
  document.addEventListener('click',function(e){
    var pk=e.target.closest?e.target.closest('.eco-pick'):null;
    if(pk){ var pin=pk.previousElementSibling; if(pin&&pin.tagName==='INPUT'){ ecoShowSG(pin,true); return; } }
    if(ecoSG&&ecoSG.style.display==='block'&&!(ecoSG.contains(e.target)||(e.target.getAttribute&&e.target.getAttribute('data-aname')!==null)||(e.target.classList&&e.target.classList.contains('eco-pick')))) ecoHideSG();
  });
})();

function renderEcoUI(){
  var box=document.getElementById('toolsBody');
  var h='<div class="eco-wrap">';
  h+='<datalist id="ecoDL">'+ecoDL()+'</datalist>';

  
  h+='<details open><summary>使用说明</summary><div class="eco-inner">'
    +'<p style="margin:0 0 6px;">这里是服务器经济系统的配套计算工具，帮你把 <b>游戏里的资源换算成金币</b>、找 <b>套利空间</b>、评估 <b>全服通胀</b>，也能当 <b>通用物价计算器</b> 用（不限于游戏）。</p>'
    +'<ul style="margin:0 0 6px;padding-left:18px;">'
    +'<li>物品名称<b>可以直接输入</b>，输入时会有服务器物价表联想；已收录物品会自动带入系统买价 / 回收价，也可手动改成你的成交价。</li>'
    +'<li>物价数据取自 2026-10-10 的服务器系统商店设置（买价 / 回收价 / 限购）。</li>'
    +'<li>“资产”按<b>回收价</b>折算；回收价显示 — 的物品不可回收（如称号收藏品），只计数量不计资产。</li>'
    +'<li>“全服经济”用的是简化货币模型（经验估计），结果仅作参考，不代表服务器真实经济。</li>'
    +'<li>“时间性价比”里的产出效率是经验估计值，可自行改成你的真实数据。</li>'
    +'</ul></div></details>';

  
  h+='<div class="eco-toolsbar"><button class="eco-btn" id="ecoResetU" title="只清空你在「自定义物价库」里添加的价格">重置自定义物价</button><button class="eco-btn" id="ecoResetAll" title="清空自定义物价并恢复所有输入为初始状态">全部重置</button></div>';

  
  h+='<div class="eco-cols"><div class="eco-col">';

  
  h+='<div class="eco-mod"><h4>资产计算器</h4><p class="eco-sub">输入你的金币和物资数量，折算你的总资产（按系统商店回收价，可手改单价）。</p>'
    +'<div class="eco-grid"><div><label>金币余额</label><input class="eco-in eco-num" id="ecoAcoin" type="number" min="0" step="any" value="0"></div></div>'
    +'<div id="ecoArows">'+ecoARowHtml()+ecoARowHtml()+'</div>'
    +'<button class="eco-addlink" id="ecoAadd">＋ 添加一行</button> '
    +'<button class="eco-btn primary" id="ecoAgo">计算总资产</button>'
    +'<div class="eco-out" id="ecoAout"></div></div>';

  
  h+='<div class="eco-mod"><h4>套利计算器</h4><p class="eco-sub">买入、卖出两个物品（或同一物品低买高卖），看单件利润、利润率与限购下的最大套利。</p>'
    +'<div class="eco-row"><div class="eco-inbox"><input class="eco-in" id="ecoBbuy" placeholder="买入物品"><button class="eco-pick" type="button">▾</button></div><input class="eco-in eco-num" id="ecoBbuyP" type="number" min="0" step="any" placeholder="买入单价"><span class="eco-apt" id="ecoBbuyD"></span></div>'
    +'<div class="eco-row"><div class="eco-inbox"><input class="eco-in" id="ecoBsell" placeholder="卖出物品"><button class="eco-pick" type="button">▾</button></div><input class="eco-in eco-num" id="ecoBsellP" type="number" min="0" step="any" placeholder="卖出单价"><span class="eco-apt" id="ecoBsellD"></span></div>'
    +'<div class="eco-grid"><div><label>数量</label><input class="eco-in eco-num" id="ecoBcnt" type="number" min="0" step="any" value="1"></div></div>'
    +'<button class="eco-btn primary" id="ecoBgo">计算套利</button>'
    +'<div class="eco-out" id="ecoBout"></div></div>';

  
  h+='<div class="eco-mod"><h4>通用物价计算器（不限于游戏）</h4><p class="eco-sub">任意物品：填名称、数量、单价算总价；再填回收/卖出价可算利润。生活中也能用。</p>'
    +'<div id="ecoCrows">'
    +'<div class="eco-row"><input class="eco-in" data-fname placeholder="物品名称"><input class="eco-in eco-num" data-fqty type="number" min="0" step="any" placeholder="数量"><input class="eco-in eco-num" data-fbuy type="number" min="0" step="any" placeholder="买入单价"><input class="eco-in eco-num" data-fsell type="number" min="0" step="any" placeholder="卖出单价"></div>'
    +'<div class="eco-row"><input class="eco-in" data-fname placeholder="物品名称"><input class="eco-in eco-num" data-fqty type="number" min="0" step="any" placeholder="数量"><input class="eco-in eco-num" data-fbuy type="number" min="0" step="any" placeholder="买入单价"><input class="eco-in eco-num" data-fsell type="number" min="0" step="any" placeholder="卖出单价"></div>'
    +'</div>'
    +'<button class="eco-addlink" id="ecoCadd">＋ 添加一行</button> '
    +'<button class="eco-btn primary" id="ecoFgo">计算</button>'
    +'<div class="eco-out" id="ecoFout"></div></div>';

  
  h+='<div class="eco-mod"><h4>攒钱计划</h4><p class="eco-sub">想买某件东西（比如 20 万金币的称号），按你每天的收入算算要攒多久。</p>'
    +'<div class="eco-grid">'
    +'<div><label>目标金额（金币）</label><input class="eco-in eco-num" id="ecoGgoal" type="number" min="0" step="any" placeholder="如 200000"></div>'
    +'<div><label>已有金币</label><input class="eco-in eco-num" id="ecoGhave" type="number" min="0" step="any" value="0"></div>'
    +'<div><label>每日收入（金币）</label><input class="eco-in eco-num" id="ecoGday" type="number" min="0" step="any" placeholder="如 3000"></div>'
    +'</div>'
    +'<button class="eco-btn primary" id="ecoGgo">计算攒钱时间</button>'
    +'<div class="eco-out" id="ecoGout"></div></div>';

  h+='</div><div class="eco-col">';

  
  h+='<div class="eco-mod"><h4>全服经济模拟（通胀推演）</h4><p class="eco-sub">估算全服货币总量，模拟“全民刷钻石”等情景对物价的影响（简化货币模型，仅供参考）。</p>'
    +'<div class="eco-grid">'
    +'<div><label>当前全服货币总量（金币）</label><input class="eco-in eco-num" id="ecoCM" type="number" min="0" step="any" placeholder="如 5000000"></div>'
    +'<div><label>当前钻石回收价（默认 14）</label><input class="eco-in eco-num" id="ecoCDia" type="number" min="0" step="any" value="14"></div>'
    +'<div><label>参与刷钻的玩家数</label><input class="eco-in eco-num" id="ecoCP" type="number" min="0" step="any" value="10"></div>'
    +'<div><label>人均日产钻石（个）</label><input class="eco-in eco-num" id="ecoCD" type="number" min="0" step="any" value="20"></div>'
    +'<div><label>持续天数</label><input class="eco-in eco-num" id="ecoCT" type="number" min="0" step="any" value="7"></div>'
    +'</div>'
    +'<button class="eco-btn primary" id="ecoCgo">推演通胀</button>'
    +'<div class="eco-out" id="ecoCout"></div></div>';

  
  h+='<div class="eco-mod"><h4>时间性价比对比</h4><p class="eco-sub">每小时做什么最赚（按系统回收价折算，效率为经验估计，可改成你的真实数据）。</p>'
    +'<div class="eco-row"><div class="eco-inbox"><input class="eco-in" id="ecoTitem" placeholder="物品名称"><button class="eco-pick" type="button">▾</button></div><input class="eco-in eco-num" id="ecoTcnt" type="number" min="0" step="any" placeholder="每小时产出数量"><button class="eco-btn" id="ecoTadd">加入对比</button></div>'
    +'<div class="eco-out" id="ecoTout"></div></div>';

  
  h+='<div class="eco-mod"><h4>自定义物价库</h4><p class="eco-sub">把你自己的成交价 / 收购价记下来（保存在本机浏览器），之后所有计算器都会优先使用你的价格。</p>'
    +'<div class="eco-row"><input class="eco-in" id="ecoUname" placeholder="物品名称"><input class="eco-in eco-num" id="ecoUbuy" type="number" min="0" step="any" placeholder="买价（可选）"><input class="eco-in eco-num" id="ecoUsell" type="number" min="0" step="any" placeholder="回收/卖出价"><input class="eco-in" id="ecoUnote" placeholder="备注（可选）"><button class="eco-btn" id="ecoUadd">添加</button></div>'
    +'<div class="eco-out" id="ecoUlist"></div></div>';

  
  h+='<div class="eco-mod"><h4>单位换算（组 / 个）</h4><p class="eco-sub">一组 = 64 个。输入单价和数量（个或组）算总价；填预算可反算能买多少。</p>'
    +'<div class="eco-grid">'
    +'<div><label>物品单价（金币 / 个）</label><input class="eco-in eco-num" id="ecoUcP" type="number" min="0" step="any" placeholder="如 14"></div>'
    +'<div><label>数量（个）</label><input class="eco-in eco-num" id="ecoUcC" type="number" min="0" step="any" value="0"></div>'
    +'<div><label>数量（组）</label><input class="eco-in eco-num" id="ecoUcG" type="number" min="0" step="any" value="0"></div>'
    +'<div><label>预算（金币，可选）</label><input class="eco-in eco-num" id="ecoUcB" type="number" min="0" step="any" placeholder="如 5000"></div>'
    +'</div>'
    +'<button class="eco-btn primary" id="ecoUcGo">换算</button>'
    +'<div class="eco-out" id="ecoUcOut"></div></div>';

  
  h+='<div class="eco-mod"><h4>购买力对比</h4><p class="eco-sub">同样一笔钱，分别能买多少件不同物品，直观看出哪边更“值”。</p>'
    +'<div class="eco-grid">'
    +'<div><label>预算（金币）</label><input class="eco-in eco-num" id="ecoPB" type="number" min="0" step="any" placeholder="如 10000"></div>'
    +'<div><label>物品 A 单价</label><input class="eco-in eco-num" id="ecoPA" type="number" min="0" step="any" placeholder="如 14"></div>'
    +'<div><label>物品 B 单价</label><input class="eco-in eco-num" id="ecoPBB" type="number" min="0" step="any" placeholder="如 40"></div>'
    +'</div>'
    +'<button class="eco-btn primary" id="ecoPGo">对比</button>'
    +'<div class="eco-out" id="ecoPOut"></div></div>';

  h+='</div></div>';

  
  h+='<details><summary>物价表参考（'+ECO_ITEMS.length+' 项）</summary><div class="eco-inner">'
    +'<input class="eco-in" id="ecoSearch" placeholder="筛选物品…" style="max-width:260px;margin-bottom:8px;">'
    +'<table class="eco-table" id="ecoTable"><thead><tr><th>分类</th><th>物品</th><th class="num">买价</th><th class="num">回收价</th><th>限购</th></tr></thead><tbody></tbody></table>'
    +'<p class="eco-hint">注：价格为 2026-10-10 系统商店设置；“称号 The Slow Tide”为收藏品（永久限购 1，商店不回收）。回收价显示 — 表示该物品商店不回收。</p>'
    +'</div></details>';

  h+='</div>';
  box.innerHTML=h;

  
  var tb=document.getElementById('ecoTable').getElementsByTagName('tbody')[0];
  var rowsHtml='';
  for(var i=0;i<ECO_ITEMS.length;i++){ var it=ECO_ITEMS[i];
    rowsHtml+='<tr data-n="'+ecoEsc(it.n).toLowerCase()+'"><td style="opacity:.65;">'+ecoEsc(it.c)+'</td><td>'+ecoEsc(it.n)+'</td><td class="num">'+ecoFmt(it.b)+'</td><td class="num">'+ecoFmt(it.s)+'</td><td>'+ecoEsc(it.note||'')+'</td></tr>';
  }
  tb.innerHTML=rowsHtml;
  var ecoSearch=document.getElementById('ecoSearch');
  if(ecoSearch) ecoSearch.addEventListener('input',function(){
    var q=ecoSearch.value.trim().toLowerCase();
    var rows=tb.rows;
    for(var i=0;i<rows.length;i++){ rows[i].style.display=(!q||rows[i].getAttribute('data-n').indexOf(q)>=0)?'':'none'; }
  });

  
  function ecoARowHtml(){
    return '<div class="eco-row"><div class="eco-inbox"><input class="eco-in" data-aname placeholder="物品名称（可直接输入）"><button class="eco-pick" type="button">▾</button></div><input class="eco-in eco-num" data-apx type="number" min="0" step="any" placeholder="回收单价·可选"><input class="eco-in eco-num" data-acnt type="number" min="0" step="any" placeholder="数量"><span class="eco-apt" data-apt></span></div>';
  }
  var aRows=document.getElementById('ecoArows');
  if(aRows) aRows.addEventListener('input',function(e){
    var t=e.target;
    if(t&&t.getAttribute('data-aname')===''){
      var row=t.closest?t.closest('.eco-row'):null;
      if(!row) return;
      var it=ecoFind(t.value);
      var ap=row.querySelector('[data-apt]');
      var px=row.querySelector('[data-apx]');
      if(ap) ap.textContent=it?('已收录 · 回收 '+ecoFmt(it.s)):'';
      if(px&&it&&it.s!=null&&px.value==='') px.value=it.s;
    }
  });
  var aAdd=document.getElementById('ecoAadd');
  if(aAdd) aAdd.onclick=function(){
    var d=document.createElement('div');
    d.innerHTML=ecoARowHtml();
    document.getElementById('ecoArows').appendChild(d);
  };
  var aGo=document.getElementById('ecoAgo');
  if(aGo) aGo.onclick=function(){
    var coin=parseFloat(document.getElementById('ecoAcoin').value)||0;
    var rows=document.getElementById('ecoArows').querySelectorAll('.eco-row');
    var total=coin, det='<table class="eco-table"><thead><tr><th>物品</th><th class="num">数量</th><th class="num">回收价</th><th class="num">小计</th></tr></thead><tbody>';
    var rowsUsed=0, unRec='';
    for(var i=0;i<rows.length;i++){
      var nm=rows[i].querySelector('[data-aname]').value.trim();
      var cnt=parseFloat(rows[i].querySelector('[data-acnt]').value)||0;
      if(!nm||cnt<=0) continue;
      var it=ecoFind(nm);
      var pxv=rows[i].querySelector('[data-apx]').value;
      var px=parseFloat(pxv);
      var price=(!isNaN(px)&&px>=0)?px:((it&&it.s!=null)?it.s:null);
      rowsUsed++;
      var shown=ecoEsc(nm)+(it?'<span class="eco-tag">'+ecoEsc(it.c)+'</span>':'');
      if(price==null||price===0){ unRec+='<div style="font-size:12px;opacity:.7;">'+ecoEsc(nm)+'：商店不回收 / 未收录，只计数量不计资产（可填回收单价后重算）。</div>'; continue; }
      var sub=cnt*price; total+=sub;
      det+='<tr><td>'+shown+'</td><td class="num">'+ecoFmt(cnt)+'</td><td class="num">'+ecoFmt(price)+'</td><td class="num">'+ecoFmt(sub)+'</td></tr>';
    }
    det+='<tr><td colspan="3"><b>金币余额</b></td><td class="num"><b>'+ecoFmt(coin)+'</b></td></tr></tbody></table>';
    document.getElementById('ecoAout').innerHTML='<div>估算总资产：<b class="big eco-num">'+ecoFmt(total)+'</b> 金币</div>'
      +(!rowsUsed?'<p class="eco-hint">还没有填写物品行。</p>':'')+det+unRec+'<p class="eco-hint">已收录物品按系统商店回收价折算（可手改单价）；未收录物品需自行填写回收单价。实际价值以交易市场为准。</p>';
  };

  
  function syncB(){
    var bi=ecoFind(document.getElementById('ecoBbuy').value);
    var si=ecoFind(document.getElementById('ecoBsell').value);
    var bd=document.getElementById('ecoBbuyD'), sd=document.getElementById('ecoBsellD');
    var bb=document.getElementById('ecoBbuyP'), sp=document.getElementById('ecoBsellP');
    bd.textContent=bi?('已收录 · 系统买价 '+ecoFmt(bi.b)):'';
    sd.textContent=si?('已收录 · 系统回收价 '+ecoFmt(si.s)):'';
    if(bi&&bi.b!=null&&!bb.value) bb.value=bi.b;
    if(si&&si.s!=null&&!sp.value) sp.value=si.s;
  }
  var bBuy=document.getElementById('ecoBbuy'), bSell=document.getElementById('ecoBsell');
  if(bBuy) bBuy.addEventListener('input',syncB);
  if(bSell) bSell.addEventListener('input',syncB);
  var bGo=document.getElementById('ecoBgo');
  if(bGo) bGo.onclick=function(){
    var buy=parseFloat(document.getElementById('ecoBbuyP').value);
    var sell=parseFloat(document.getElementById('ecoBsellP').value);
    var cnt=parseFloat(document.getElementById('ecoBcnt').value)||1;
    if(isNaN(buy)||isNaN(sell)||buy<0||sell<0){ document.getElementById('ecoBout').innerHTML='<span class="eco-warn">请填写买入价和卖出价。</span>'; return; }
    var profit=sell-buy, margin=(buy>0)?(profit/buy*100):0, total=profit*cnt;
    var bi=ecoFind(document.getElementById('ecoBbuy').value), si=ecoFind(document.getElementById('ecoBsell').value);
    var note='';
    if(bi&&si&&bi.n===si.n){ var it=bi;
      if(profit>0) note='<div class="eco-ok">⚠ 系统商店存在倒挂（回收价 '+ecoFmt(it.s)+' &gt; 买价 '+ecoFmt(it.b)+'），可直接在商店循环套利。</div>';
      else note='<div class="eco-hint">同一物品在商店买进卖出是亏的（商店赚差价），套利主要发生在玩家市场。</div>';
    }
    if(bi&&bi.note&&bi.note.indexOf('限购')>=0){
      note+='<div class="eco-hint">该物品 '+ecoEsc(bi.note)+'，满额度最大套利约 <b>'+ecoFmt(Math.max(0,profit)*((parseInt(bi.note.replace(/\D/g,'')||0,10))||0))+'</b> 金币。</div>';
    }
    document.getElementById('ecoBout').innerHTML='<div>单件利润：<b class="big eco-num '+(profit>=0?'eco-ok" style="color:':'')+(profit<0?'eco-warn" style="color:':'')+'\'>'+(profit>=0?'+':'')+ecoFmt(profit)+'</b> 金币　利润率：<b class="eco-num">'+(profit>=0?'+':'')+ecoFmt(margin)+'%</b></div>'
      +'<div>共 '+ecoFmt(cnt)+' 件：总利润 <b class="eco-num">'+(profit>=0?'+':'')+ecoFmt(total)+'</b> 金币</div>'+note;
  };
  syncB();

  
  var cGo=document.getElementById('ecoCgo');
  if(cGo) cGo.onclick=function(){
    var M=parseFloat(document.getElementById('ecoCM').value);
    var dia=parseFloat(document.getElementById('ecoCDia').value)||14;
    var P=parseFloat(document.getElementById('ecoCP').value)||0;
    var D=parseFloat(document.getElementById('ecoCD').value)||0;
    var T=parseFloat(document.getElementById('ecoCT').value)||0;
    if(isNaN(M)||M<=0){ document.getElementById('ecoCout').innerHTML='<span class="eco-warn">请填写当前全服货币总量（这是推演的基准）。</span>'; return; }
    var newGold=P*D*T*dia;
    var infl=newGold/M*100;
    var m2=M+newGold;
    var newDia=dia/(1+infl/100);
    var o='<div>新增注入金币：<b class="eco-num">'+ecoFmt(newGold)+'</b>（'+ecoFmt(P)+' 人 × 日产 '+ecoFmt(D)+' 钻 × '+ecoFmt(T)+' 天 × 回收 '+ecoFmt(dia)+'）</div>'
      +'<div>货币总量：<b class="eco-num">'+ecoFmt(M)+'</b> → <b class="eco-num">'+ecoFmt(m2)+'</b>（+'+ecoFmt(infl)+'%）</div>'
      +'<div>按简化货币模型，物价水平预计上涨约 <b class="eco-num">'+ecoFmt(infl)+'%</b>，钻石回收价或从 <b class="eco-num">'+ecoFmt(dia)+'</b> 跌至约 <b class="eco-num">'+ecoFmt(newDia)+'</b>。</div>'
      +'<p class="eco-hint">模型假设：货币数量论（物价 ∝ 货币量），未计回收、限购与玩家囤积。此预测是经验估计，仅作经营参考。</p>';
    document.getElementById('ecoCout').innerHTML=o;
  };

  
  var ecoTrows=[{name:'钻石',cnt:12},{name:'远古残骸',cnt:8},{name:'铁锭',cnt:40},{name:'橡木原木',cnt:256},{name:'小麦',cnt:384},{name:'生牛肉',cnt:200}];
  function renderT(){
    var o='<table class="eco-table"><thead><tr><th>项目</th><th class="num">每小时产出</th><th class="num">回收单价</th><th class="num">折合金币/时</th></tr></thead><tbody>';
    var list=[];
    for(var i=0;i<ecoTrows.length;i++){ var r=ecoTrows[i], it=ecoFind(r.name);
      if(!it||it.s==null) continue;
      list.push({name:it.n,cnt:r.cnt,g:r.cnt*it.s,it:it});
    }
    list.sort(function(a,b){ return b.g-a.g; });
    for(var j=0;j<list.length;j++){ var x=list[j];
      o+='<tr><td>'+ecoEsc(x.name)+'<span class="eco-tag">'+ecoEsc(x.it.c)+'</span></td><td class="num">'+ecoFmt(x.cnt)+'</td><td class="num">'+ecoFmt(x.it.s)+'</td><td class="num"><b>'+ecoFmt(x.g)+'</b></td></tr>';
    }
    o+='</tbody></table><p class="eco-hint">内置效率为经验估计：钻石 12/时、远古残骸 8/时、刷铁机 40 铁锭/时、伐木 256 原木/时、自动小麦田 384 小麦/时、养牛场 200 牛肉/时。加入你自己的数据做对比。</p>';
    document.getElementById('ecoTout').innerHTML=o;
  }
  var tAdd=document.getElementById('ecoTadd');
  if(tAdd) tAdd.onclick=function(){
    var nm=document.getElementById('ecoTitem').value.trim();
    var cnt=parseFloat(document.getElementById('ecoTcnt').value)||0;
    if(!nm||cnt<=0) return;
    ecoTrows.push({name:nm,cnt:cnt});
    renderT();
    document.getElementById('ecoTitem').value=''; document.getElementById('ecoTcnt').value='';
  };
  renderT();

  
  function addCRow(){
    var d=document.createElement('div');
    d.className='eco-row';
    d.innerHTML='<input class="eco-in" data-fname placeholder="物品名称"><input class="eco-in eco-num" data-fqty type="number" min="0" step="any" placeholder="数量"><input class="eco-in eco-num" data-fbuy type="number" min="0" step="any" placeholder="买入单价"><input class="eco-in eco-num" data-fsell type="number" min="0" step="any" placeholder="卖出单价">';
    document.getElementById('ecoCrows').appendChild(d);
  }
  var cAdd=document.getElementById('ecoCadd');
  if(cAdd) cAdd.onclick=addCRow;
  var fGo=document.getElementById('ecoFgo');
  if(fGo) fGo.onclick=function(){
    var rows=document.getElementById('ecoCrows').querySelectorAll('.eco-row');
    var det='<table class="eco-table"><thead><tr><th>物品</th><th class="num">数量</th><th class="num">买入单价</th><th class="num">卖出单价</th><th class="num">总价值</th><th class="num">利润</th></tr></thead><tbody>';
    var total=0, profitSum=0, used=0;
    for(var i=0;i<rows.length;i++){
      var nm=rows[i].querySelector('[data-fname]').value.trim();
      var qty=parseFloat(rows[i].querySelector('[data-fqty]').value)||0;
      var buy=parseFloat(rows[i].querySelector('[data-fbuy]').value);
      var sell=parseFloat(rows[i].querySelector('[data-fsell]').value);
      if(!nm&&!qty&&isNaN(buy)&&isNaN(sell)) continue;
      if(!nm){ nm='（未命名）'; }
      if(qty<=0) continue;
      used++;
      var price=!isNaN(sell)?sell:(!isNaN(buy)?buy:0);
      var val=qty*price;
      var pf=(!isNaN(sell)&&!isNaN(buy))?(sell-buy)*qty:null;
      total+=val; if(pf!=null) profitSum+=pf;
      det+='<tr><td>'+ecoEsc(nm)+'</td><td class="num">'+ecoFmt(qty)+'</td><td class="num">'+ecoFmt(buy)+'</td><td class="num">'+ecoFmt(sell)+'</td><td class="num">'+ecoFmt(val)+'</td><td class="num">'+(pf==null?'—':(pf>=0?'+':'')+ecoFmt(pf))+'</td></tr>';
    }
    det+='</tbody></table>';
    document.getElementById('ecoFout').innerHTML=(used?'<div>总价值：<b class="big eco-num">'+ecoFmt(total)+'</b>　利润合计：<b class="eco-num '+(profitSum>=0?'eco-ok':'eco-warn')+'">'+(profitSum>=0?'+':'')+ecoFmt(profitSum)+'</b></div>':'<p class="eco-hint">还没有填写数据。</p>')+det
      +'<p class="eco-hint">没填卖出价时按买入单价计总价值；两者都填则额外算利润。不限物品，生活里算账也能用。</p>';
  };

  
  var gGo=document.getElementById('ecoGgo');
  if(gGo) gGo.onclick=function(){
    var goal=parseFloat(document.getElementById('ecoGgoal').value);
    var have=parseFloat(document.getElementById('ecoGhave').value)||0;
    var day=parseFloat(document.getElementById('ecoGday').value)||0;
    if(isNaN(goal)||goal<=0){ document.getElementById('ecoGout').innerHTML='<span class="eco-warn">请填写目标金额。</span>'; return; }
    if(day<=0){ document.getElementById('ecoGout').innerHTML='<span class="eco-warn">请填写每日收入。</span>'; return; }
    var need=Math.max(0,goal-have);
    var days=Math.ceil(need/day);
    var o='<div>还差 <b class="eco-num">'+ecoFmt(need)+'</b> 金币，按每日 <b class="eco-num">'+ecoFmt(day)+'</b> 收入，大约需要 <b class="big eco-num">'+ecoFmt(days)+'</b> 天</div>';
    if(days>0&&days<3650) o+='<div>约 '+ecoFmt(Math.round(days/30))+' 个月 / '+ecoFmt((days/365).toFixed(1))+' 年。</div>';
    if(need<=0) o+='<div class="eco-ok">金币已经够了，直接买！</div>';
    o+='<p class="eco-hint">收入参考：把「时间性价比」里每小时产出 × 你的游戏时长就是日收入；也可以直接用你自己的实际日收入。</p>';
    document.getElementById('ecoGout').innerHTML=o;
  };

  
  function renderUList(){
    var box=document.getElementById('ecoUlist');
    if(!box) return;
    if(!ECO_USER.length){ box.innerHTML='<p class="eco-hint" style="margin:0;">还没有自定义物品。添加后即可在所有计算器里使用。</p>'; return; }
    var o='<table class="eco-table"><thead><tr><th>物品</th><th class="num">买价</th><th class="num">回收/卖出价</th><th>备注</th><th></th></tr></thead><tbody>';
    for(var i=0;i<ECO_USER.length;i++){ var u=ECO_USER[i];
      o+='<tr><td>'+ecoEsc(u.n)+'<span class="eco-tag">自定义</span></td><td class="num">'+ecoFmt(u.b)+'</td><td class="num">'+ecoFmt(u.s)+'</td><td>'+ecoEsc(u.note||'')+'</td><td><button class="eco-btn" data-udel="'+i+'" style="padding:3px 10px;font-size:12px;">删除</button></td></tr>';
    }
    o+='</tbody></table><p class="eco-hint">自定义价格保存在本机浏览器（localStorage），换设备或清缓存后会丢失。</p>';
    box.innerHTML=o;
    var dels=box.querySelectorAll('[data-udel]');
    for(var j=0;j<dels.length;j++){ dels[j].onclick=function(){ ECO_USER.splice(parseInt(this.getAttribute('data-udel'),10),1); ecoSaveUser(); renderUList(); }; }
  }
  var uAdd=document.getElementById('ecoUadd');
  if(uAdd) uAdd.onclick=function(){
    var nm=document.getElementById('ecoUname').value.trim();
    var s=parseFloat(document.getElementById('ecoUsell').value);
    if(!nm||isNaN(s)||s<0){ document.getElementById('ecoUlist').innerHTML='<span class="eco-warn">名称和回收/卖出价必填。</span>'; return; }
    var b=parseFloat(document.getElementById('ecoUbuy').value);
    ECO_USER.push({n:nm,b:isNaN(b)?null:b,s:s,note:document.getElementById('ecoUnote').value.trim()||''});
    ecoSaveUser();
    document.getElementById('ecoUname').value=''; document.getElementById('ecoUbuy').value=''; document.getElementById('ecoUsell').value=''; document.getElementById('ecoUnote').value='';
    renderUList();
  };
  renderUList();

  
  var rU=document.getElementById('ecoResetU'), rA=document.getElementById('ecoResetAll');
  if(rU) rU.onclick=function(){
    if(!ECO_USER.length){ ECO_USER=[]; ecoSaveUser(); renderEcoUI(); return; }
    TSTUI.confirm('确定清空你的自定义物价库吗？',{title:'清空物价库',okText:'清空'}).then(function(ok){
      if(!ok) return;
      ECO_USER=[]; ecoSaveUser(); renderEcoUI();
    });
  };
  if(rA) rA.onclick=function(){
    TSTUI.confirm('确定全部重置吗？将清空自定义物价并恢复所有输入为初始状态。',{title:'全部重置',okText:'重置'}).then(function(ok){
      if(!ok) return;
      ECO_USER=[]; ecoSaveUser(); renderEcoUI();
    });
  };

  

  
  var ucGo=document.getElementById('ecoUcGo');
  if(ucGo) ucGo.onclick=function(){
    var p=parseFloat(document.getElementById('ecoUcP').value);
    var c=parseFloat(document.getElementById('ecoUcC').value)||0;
    var g=parseFloat(document.getElementById('ecoUcG').value)||0;
    var b=document.getElementById('ecoUcB').value;
    var o='';
    if(!isNaN(p)&&p>=0&&(c>0||g>0)){
      var total=p*(c+g*64);
      var units=c+g*64;
      o+='<p class="eco-strong">总价：<b>'+ecoFmt(total)+' 金币</b></p>'
        +'<p class="eco-hint" style="margin-top:4px;">合计 '+units.toLocaleString('zh-CN')+' 个（约 '+ecoFmt(units/64)+' 组）；按系统回收价，卖商店可得 <b>'+ecoFmt(total*0.7)+'</b> 金币（回收折价 30%）。</p>';
    }
    if(!isNaN(p)&&p>0&&b!==''){
      var bv=parseFloat(b);
      if(!isNaN(bv)&&bv>=0){
        var q=Math.floor(bv/p);
        o+='<p class="eco-strong" style="margin-top:8px;">预算 '+ecoFmt(bv)+' 金币可买：<b>'+q.toLocaleString('zh-CN')+' 个</b>（约 '+ecoFmt(q/64)+' 组）</p>';
      }
    }
    document.getElementById('ecoUcOut').innerHTML=o||'<span class="eco-warn">请填写物品单价，并填数量或预算。</span>';
  };

  
  var pGo=document.getElementById('ecoPGo');
  if(pGo) pGo.onclick=function(){
    var b=parseFloat(document.getElementById('ecoPB').value);
    var a=parseFloat(document.getElementById('ecoPA').value);
    var bb=parseFloat(document.getElementById('ecoPBB').value);
    var box=document.getElementById('ecoPOut');
    if(isNaN(b)||b<0||isNaN(a)||a<=0||isNaN(bb)||bb<=0){ box.innerHTML='<span class="eco-warn">请填写预算和 A / B 两个单价（单价需大于 0）。</span>'; return; }
    var qa=Math.floor(b/a), qb=Math.floor(b/bb);
    var o='<table class="eco-table"><thead><tr><th></th><th class="num">单价</th><th class="num">预算可买（个）</th><th class="num">约（组）</th></tr></thead><tbody>'
      +'<tr><td>物品 A</td><td class="num">'+ecoFmt(a)+'</td><td class="num">'+qa.toLocaleString('zh-CN')+'</td><td class="num">'+ecoFmt(qa/64)+'</td></tr>'
      +'<tr><td>物品 B</td><td class="num">'+ecoFmt(bb)+'</td><td class="num">'+qb.toLocaleString('zh-CN')+'</td><td class="num">'+ecoFmt(qb/64)+'</td></tr>'
      +'</tbody></table>';
    if(qa>qb) o+='<p class="eco-strong">同样 '+ecoFmt(b)+' 金币，买 A 比买 B 多 <b>'+(qa-qb).toLocaleString('zh-CN')+' 个</b>。</p>';
    else if(qb>qa) o+='<p class="eco-strong">同样 '+ecoFmt(b)+' 金币，买 B 比买 A 多 <b>'+(qb-qa).toLocaleString('zh-CN')+' 个</b>。</p>';
    else o+='<p class="eco-hint">同样 '+ecoFmt(b)+' 金币，A / B 买到的数量一样。</p>';
    box.innerHTML=o;
  };
}

