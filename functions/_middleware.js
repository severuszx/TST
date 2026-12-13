import { EVENT_CARD } from './_event_card.js';
import { AXI_HTML } from './_axi_widget.js';

const HTML_PATHS = new Set(['/', '/index.html']);
const LOGIN_PATHS = new Set(['/login', '/login.html']);
const DEADLINE_TAG = '/vote-deadline.js?v=3';

function patchLogin(html) {
  const oldBlock = "if(!tsToken){ $('loginHint').textContent='请先完成上方人机验证'; renderTs(); return; }";
  const newBlock = "if(!tsToken && !window.__tsDown){ $('loginHint').textContent='人机验证还没出来，等一下再登；一直不出来就直接输密码登'; renderTs(); return; }";
  const oldErr = "'error-callback':function(){ tsToken=''; }";
  const newErr = "'error-callback':function(){ tsToken=''; window.__tsDown=1; var _h=document.getElementById('loginHint'); if(_h && !_h.textContent){ _h.textContent='人机验证没加载出来。换流量或关代理再试；这次直接输密码也能登。'; } }";
  if (html.indexOf(oldBlock) >= 0) html = html.replace(oldBlock, newBlock);
  if (html.indexOf(oldErr) >= 0) html = html.replace(oldErr, newErr);
  return html;
}

const VOTE_STRIPS = [
  '<button class="nav-link nav-disabled" data-nav="vote" type="button" title="投票功能维护中，暂未开放">投票</button>',
  '<button class="nav-link" onclick="location.href=\'index.html#vote\'">投票</button>',
  '<a class="nav-link" href="#vote">投票</a>',
  '<button class="admin-tab" data-tab="vote">投票管理</button>',
];

function stripVote(html) {
  for (let i = 0; i < VOTE_STRIPS.length; i++) {
    html = html.split(VOTE_STRIPS[i]).join('');
  }
  html = html.replace(/<section id="vote" class="page">[\s\S]*?<\/section>/, '');
  if (html.indexOf('/vote-widget.js') >= 0) {
    html = html.replace(/<script[^>]*vote-widget\.js[^>]*><\/script>\s*/g, '');
  }
  if (html.indexOf('/vote-deadline.js') >= 0) {
    html = html.replace(/<script[^>]*vote-deadline\.js[^>]*><\/script>\s*/g, '');
  }
  return html;
}

const BUSY_HTML = `<style>
#tstBusy{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(24,37,34,.42);z-index:99998;display:none;align-items:center;justify-content:center;padding:20px;}
#tstBusy.on{display:flex;}
#tstBusy .bx{background:#F8FAF8;border-radius:14px;padding:18px 22px;display:flex;align-items:center;gap:14px;box-shadow:0 12px 34px rgba(0,0,0,.2);max-width:320px;}
#tstBusy img{width:52px;height:auto;display:block;flex:none;}
#tstBusy b{display:block;font-size:14px;color:#182522;}
#tstBusy em{display:block;font-style:normal;font-size:12px;color:#69766F;margin-top:3px;line-height:1.6;}
#tstBusy .ring{width:18px;height:18px;border:2px solid #DDE5E0;border-top-color:#182522;border-radius:50%;animation:tstSpin .8s linear infinite;flex:none;}
@keyframes tstSpin{to{transform:rotate(360deg);}}
@media (prefers-reduced-motion: reduce){#tstBusy .ring{animation:none;}}
</style>
<div id="tstBusy" role="status" aria-live="polite"><div class="bx"><img src="https://aka.doubaocdn.com/s/ZGySxop070" alt=""><div class="ring"></div><div><b id="tstBusyT">处理中…</b><em>别关页面，马上好</em></div></div></div>
<script>window.tstBusy=function(on,t){var e=document.getElementById('tstBusy');if(!e)return;if(on){var b=document.getElementById('tstBusyT');if(t&&b)b.textContent=t;e.classList.add('on');}else{e.classList.remove('on');}};window.tstBusy(0);</script>`;

const SHARE_HTML = `<style>.post-pcard{cursor:pointer;}</style>
<script>
(function(){
  if(window.__tstShare) return; window.__tstShare=1;
  window.tstShare=function(o){
    var url=o.url, title=o.title||'The Slow Tide', text=o.text||'';
    if(navigator.share){ navigator.share({title:title,text:text,url:url}).catch(function(){}); return; }
    if(navigator.clipboard){ navigator.clipboard.writeText(url).then(function(){ if(window.showToast) showToast('链接已复制，去 QQ 或微信粘贴'); },function(){ window.prompt('复制这个链接',url); }); return; }
    window.prompt('复制这个链接',url);
  };
  function makeAva(pid,name){
    var wrap=document.createElement('span');
    wrap.style.cssText='width:30px;height:30px;border-radius:50%;background:#D5E9E1;color:#1E5647;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;flex:none;overflow:hidden;';
    wrap.textContent=String(name||'?').slice(0,1);
    if(pid && pid.indexOf('feed-')!==0){
      var img=document.createElement('img');
      img.src='/api/post-img?id='+encodeURIComponent(pid)+'&k=a';
      img.alt=''; img.loading='lazy';
      img.style.cssText='width:100%;height:100%;object-fit:cover;display:none;';
      img.onload=function(){ wrap.textContent=''; wrap.appendChild(img); img.style.display='block'; };
      img.onerror=function(){ img.remove(); };
      wrap.appendChild(img);
    }
    return wrap;
  }
  function deco(){
    var box=document.getElementById('postList'); if(!box) return;
    var cards=box.querySelectorAll('.post-pcard');
    for(var i=0;i<cards.length;i++){
      var c=cards[i];
      if(c.getAttribute('data-tstava')) continue;
      var bar=c.firstElementChild;
      if(!bar || !bar.querySelector('b')) continue;
      c.setAttribute('data-tstava','1');
      var pid=c.getAttribute('data-pid')||'';
      var nm=(bar.querySelector('b').textContent||'').trim();
      bar.insertBefore(makeAva(pid,nm),bar.firstChild);
    }
  }
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest) return;
    var ab=t.closest('[data-annshare]');
    if(ab){
      e.preventDefault();
      var id=ab.getAttribute('data-annshare')||'';
      var card=ab.closest('.card');
      var h=card?card.querySelector('h3'):null;
      tstShare({title:h?h.textContent.trim():'服务器公告', text:'', url:location.origin+'/announcement?a='+encodeURIComponent(id)});
      return;
    }
    var c=t.closest('.post-pcard');
    if(!c) return;
    if(t.closest('button,a,input,textarea,select,.post-cm')) return;
    var pid=c.getAttribute('data-pid')||'';
    if(pid.indexOf('feed-')===0) location.href='/notice?f='+encodeURIComponent(pid.slice(5));
    else if(pid) location.href='/post?id='+encodeURIComponent(pid);
  },false);
  var mo=new MutationObserver(function(){ deco(); });
  mo.observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState!=='loading') deco(); else document.addEventListener('DOMContentLoaded',deco);
})();
</script>`;

function injectBusy(html) {
  if (html.indexOf('id="tstBusy"') >= 0) return html;
  const i = html.lastIndexOf('</body>');
  if (i < 0) return html;
  let out = html.slice(0, i) + BUSY_HTML + html.slice(i);
  if (out.indexOf('id="axiFab"') < 0) {
    const j = out.lastIndexOf('</body>');
    if (j >= 0) out = out.slice(0, j) + AXI_HTML + out.slice(j);
  }
  if (out.indexOf('__tstShare') < 0) {
    const k = out.lastIndexOf('</body>');
    if (k >= 0) out = out.slice(0, k) + SHARE_HTML + out.slice(k);
  }
  return out;
}

const EVENT_TAG = 'data-event="skysprint-s1"';

function injectEvent(html) {
  if (html.indexOf(EVENT_TAG) >= 0) return html;
  const re = /<div class="card">\s*<h3>🏁 S1 裂痕杯/;
  if (re.test(html)) {
    html = html.replace(re, function () { return EVENT_CARD + '<div class="card">\n\n<h3>🏁 S1 裂痕杯'; });
  }
  const stale = '<p class="empty-hint">暂无进行中赛事；已结束的赛事会在回放区标注「已结束」，不再占用这里。</p>';
  if (html.indexOf(stale) >= 0) {
    html = html.replace(stale, '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;padding:4px 0;"><b>破空竞速 S1</b><span style="color:var(--text-secondary);">报名中 · 2026-12-19 22:00 截止</span></div>');
  }
  const homeCard = '定期举办裂痕杯等赛事，官方统一发放装备，公平竞技赢取奖励。';
  if (html.indexOf(homeCard) >= 0) {
    html = html.replace(homeCard, '定期举办裂痕杯、破空竞速等赛事。破空竞速 S1 报名中，12-19 22:00 截止。');
  }
  return html;
}

const HERO_TAG = 'data-slide="emblem-1229004"';

function injectHero(html) {
  if (html.indexOf(HERO_TAG) >= 0) return html;
  const anchor = '<div class="slide-item"><img src="ad3.jpg" alt="轮播图3" loading="lazy"></div>';
  if (html.indexOf(anchor) < 0) return html;
  const slide = '<div class="slide-item" data-slide="emblem-1229004"><img src="https://aka.doubaocdn.com/s/Dh9nVJHy5O" alt="玩家 UID 1229004 用金块在出生点搭出的党徽" loading="lazy"></div>';
  return html.replace(anchor, anchor + '\n' + slide);
}

const POST_PAIRS = [
  ['<div class="post-panel-head"><span>发布帖子</span><span class="post-msg">内测阶段需填写卡密</span></div>',
   '<div class="post-panel-head"><span>发布帖子</span><span class="post-msg">登录后直接发布，每天首次 +20 积分</span></div>'],
  ['<div class="form-row"><label>卡密</label><input type="text" id="poCard" maxlength="20" placeholder="TSTP-XXXXXXXXXX"></div>\n', ''],
  ['<div class="form-row"><label>游戏昵称</label><input type="text" id="poName" maxlength="24" placeholder="你的游戏名称"></div>',
   '<div class="form-row"><label>昵称（可选）</label><input type="text" id="poName" maxlength="24" placeholder="留空就用账号昵称"></div>'],
  ["    const card=document.getElementById('poCard').value.trim().toUpperCase();", "    const tk=localStorage.getItem('tst_token')||'';"],
  ["    if(!name){ msg.textContent='请填写游戏昵称'; return; }", "    if(!tk){ msg.textContent='请先登录后再发帖'; return; }"],
  ["    if(!card){ msg.textContent='请填写卡密（内测阶段需要）'; return; }\n", ''],
  ["document.getElementById('poCard').value=''; ", ''],
];

const POST_FIX_PAIRS = [
  ["fetch(POST_API+'/create',", "fetch('/api/post',"],
  ["      else msg.textContent='发布失败：'+((d&&d.error)||'未知错误');",
   "      else if(d&&d.error==='banned'){ msg.textContent=d.msg||'帖子里有违禁词，改一下再发'; }\n      else msg.textContent='发布失败：'+((d&&(d.msg||d.error))||'未知错误');"],
  ["      const cnt=document.getElementById('poCount'); if(cnt) cnt.textContent='共 '+list.length+' 条帖子';",
   "      list.sort(function(a,b){var pa=a.pinned?1:0,pb=b.pinned?1:0;if(pa!==pb)return pb-pa;var ta=String(a.created_at||''),tb=String(b.created_at||'');if(ta!==tb)return tb.localeCompare(ta);var ia=Number(a.id)||0,ib=Number(b.id)||0;return ib-ia;})\n      const cnt=document.getElementById('poCount'); if(cnt) cnt.textContent='共 '+list.length+' 条帖子';"],
  ["            '<button class=\"btn\" data-act=\"cm\">评论 '+p.comments+'</button>'+",
   "            '<button class=\"btn\" data-act=\"cm\">评论 '+p.comments+'</button>'+'<button class=\"btn\" data-act=\"del\" style=\"margin-left:auto;color:#A33B32;\">删除</button>'+'<a class=\"btn\" href=\"/post?id='+(p.id||'')+'\">分享</a>'+"],
  ["      box.querySelectorAll('[data-act=\"cm\"]').forEach(b=>{ b.onclick=function(){ toggleCm(b); }; });",
   "      box.querySelectorAll('[data-act=\"cm\"]').forEach(b=>{ b.onclick=function(){ toggleCm(b); }; })\n      box.querySelectorAll('[data-act=\"del\"]').forEach(b=>{ b.onclick=function(){ delPost(b); }; });"],
  ["  async function toggleCm(btn){",
   "  async function delPost(btn){\n    const card=btn.closest('.card'); const pid=card.getAttribute('data-pid');\n    if(!pid) return;\n    if(!confirm('删掉这条帖子？删了没法恢复。')) return;\n    btn.disabled=true; btn.textContent='删除中…';\n    try{\n      const r=await fetch(POST_API+'/delete',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(localStorage.getItem('tst_token')||'')},body:JSON.stringify({post_id:Number(pid)})});\n      const d=await r.json().catch(function(){return {};});\n      if(d&&d.ok){ card.remove(); showToast('已删除'); return; }\n      btn.disabled=false; btn.textContent='删除';\n      if(d&&d.error==='unauthorized') showToast('登录后才能删自己的帖子');\n      else showToast('删除失败：'+((d&&d.msg)||(d&&d.error)||'接口没返回 ok'));\n    }catch(e){ btn.disabled=false; btn.textContent='删除'; showToast('网络异常，稍后重试'); }\n  }\n  async function toggleCm(btn){"],
  ["    document.getElementById('poOpenBtn').onclick=function(){\n      const p=document.getElementById('postPanel');\n      p.style.display=(p.style.display==='none')?'block':'none';\n      this.textContent=(p.style.display==='none')?'✍ 发帖':'收起';\n    };",
   "    document.getElementById('poOpenBtn').onclick=function(){ location.href='/write'; };"],
  ["const r=await fetch(POST_API+'/list?sort='+poSort+'&filter='+poFilter+'&dev='+encodeURIComponent(pDev()),{cache:'no-store'});",
   "const r=await fetch('/api/posts?sort='+poSort+'&filter='+poFilter,{cache:'no-store'});"],
  ["        if(!p.feed){",
   "        if(p.feed){\n          body+='<div style=\"display:flex;gap:10px;margin-top:12px;font-size:13px;justify-content:flex-end;\"><a class=\"btn\" href=\"/notice?f='+encodeURIComponent(String(p.id).replace('feed-',''))+'\">分享</a></div>';\n        }\n        if(!p.feed){"],
  ['      <button class="collapse-btn" data-box="nbox-${esc(a.id)}" style="display:none;">展开全部</button>',
   '      <button class="collapse-btn" data-box="nbox-${esc(a.id)}" style="display:none;">展开全部</button>\n      <button class="btn" data-annshare="${esc(a.id)}" style="margin-top:12px;">分享这条公告</button>'],
];

const BUSY_PAIRS = [
  ["      const r=await fetch(POST_API+'/create'",
   "      tstBusy(1,'正在发布…');\n      const r=await fetch(POST_API+'/create'"],
  ["      const d=await r.json();\n      if(d&&d.ok){ msg.textContent='发布成功！';",
   "      const d=await r.json();\n      tstBusy(0);\n      if(d&&d.ok){ msg.textContent='发布成功！';"],
  ["    }catch(e){ msg.textContent='网络异常，请稍后重试';",
   "    }catch(e){ tstBusy(0); msg.textContent='网络异常，请稍后重试';"],
];

function patchPost(html) {
  for (let q = 0; q < POST_FIX_PAIRS.length; q++) {
    if (html.indexOf(POST_FIX_PAIRS[q][0]) >= 0) html = html.split(POST_FIX_PAIRS[q][0]).join(POST_FIX_PAIRS[q][1]);
  }
  for (let k = 0; k < BUSY_PAIRS.length; k++) {
    if (html.indexOf(BUSY_PAIRS[k][0]) >= 0) html = html.split(BUSY_PAIRS[k][0]).join(BUSY_PAIRS[k][1]);
  }
  if (html.indexOf('id="poCard"') < 0) return html;
  for (let i = 0; i < POST_PAIRS.length; i++) {
    const a = POST_PAIRS[i][0], b = POST_PAIRS[i][1];
    if (html.indexOf(a) >= 0) html = html.split(a).join(b);
  }
  return html;
}

export async function onRequest(context) {
  const { request, next } = context;
  let pathname = '/';
  try { pathname = new URL(request.url).pathname; } catch (e) {}

  if (LOGIN_PATHS.has(pathname)) {
    const res = await next();
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/html')) return res;
    try {
      const html = patchLogin(await res.text());
      const headers = new Headers(res.headers);
      headers.delete('content-length');
      headers.set('content-type', 'text/html; charset=utf-8');
      headers.set('cache-control', 'no-store');
      return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
    } catch (e) {
      return res;
    }
  }

  if (!HTML_PATHS.has(pathname)) return next();

  const res = await next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;

  try {
    let html = await res.text();
    html = patchPost(injectBusy(injectEvent(injectHero(stripVote(html)))));
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'no-store');
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
