export const AXI_HTML = `<style>
#axiFab{position:fixed;right:16px;bottom:16px;width:64px;height:64px;border-radius:50%;border:none;padding:0;background:none;box-shadow:0 6px 18px rgba(24,37,34,.22);cursor:pointer;z-index:99990;overflow:hidden;display:block;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:box-shadow .18s ease;}
#axiFab img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;transform-origin:50% 88%;animation:axiIdle 5.6s ease-in-out infinite;}
#axiFab:hover{box-shadow:0 10px 24px rgba(24,37,34,.28);}
#axiFab:focus-visible{outline:2px solid #2F6F5E;outline-offset:3px;}
#axiFab.poke img{animation:axiPoke .52s cubic-bezier(.34,1.56,.64,1);}
#axiFab.chat img{animation:axiTalk 3.2s ease-in-out infinite;}
@keyframes axiIdle{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-2px) scale(1.015);}}
@keyframes axiPoke{0%{transform:scale(1,1);}30%{transform:scale(1.12,.86);}55%{transform:scale(.94,1.1);}75%{transform:scale(1.04,.97);}100%{transform:scale(1,1);}}
@keyframes axiTalk{0%,100%{transform:translateY(0);}35%{transform:translateY(-3px);}70%{transform:translateY(-1px);}}
@media (prefers-reduced-motion: reduce){#axiFab img{animation:none !important;}}
#axiBubble{position:fixed;right:88px;bottom:26px;background:#182522;color:#F8FAF8;font-size:12.5px;line-height:1.5;padding:8px 12px;border-radius:12px;border-bottom-right-radius:4px;box-shadow:0 8px 20px rgba(24,37,34,.24);z-index:99992;opacity:0;transform:translateY(6px) scale(.96);pointer-events:none;transition:opacity .18s ease,transform .18s ease;max-width:210px;}
#axiBubble.on{opacity:1;transform:translateY(0) scale(1);}
#axiBubble b{font-weight:600;}
#axiBubble i{display:block;font-style:normal;color:#B9C7BF;font-size:11px;margin-top:3px;}
#axiPanel{position:fixed;right:16px;bottom:90px;width:334px;max-width:calc(100vw - 32px);height:452px;max-height:calc(100vh - 124px);background:#fff;border:1px solid #E3EAE5;border-radius:14px;box-shadow:0 18px 48px rgba(24,37,34,.22);display:none;flex-direction:column;overflow:hidden;z-index:99991;}
#axiPanel.on{display:flex;}
#axiHead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #EEF2EF;flex:none;}
#axiHead .av{width:36px;height:36px;border-radius:50%;overflow:hidden;border:none;padding:0;background:none;cursor:pointer;flex:none;touch-action:manipulation;}
#axiHead .av img{width:100%;height:100%;display:block;object-fit:cover;}
#axiHead .av:active img{transform:scale(1.1,.92);}
#axiHead b{font-size:14px;color:#182522;display:block;}
#axiHead span{font-size:11px;color:#69766F;display:block;}
#axiHead .x{margin-left:auto;border:none;background:none;font-size:22px;line-height:1;color:#69766F;cursor:pointer;padding:6px 8px;}
#axiHead .clr{margin-left:auto;border:none;background:none;font-size:11.5px;color:#69766F;cursor:pointer;padding:6px 4px;}
#axiBody{flex:1;overflow-y:auto;padding:12px 14px;background:#FBFCFB;-webkit-overflow-scrolling:touch;}
#axiBody .m{max-width:86%;font-size:13px;line-height:1.65;padding:9px 12px;border-radius:12px;margin-bottom:8px;white-space:pre-wrap;word-break:break-word;}
#axiBody .u{margin-left:auto;background:#182522;color:#F8FAF8;border-bottom-right-radius:4px;}
#axiBody .a{background:#fff;border:1px solid #E3EAE5;color:#182522;border-bottom-left-radius:4px;}
#axiBody .a.typing::after{content:'';display:inline-block;width:2px;height:12px;background:#182522;margin-left:2px;vertical-align:-2px;animation:axiCaret .8s steps(1) infinite;}
@keyframes axiCaret{50%{opacity:0;}}
#axiBody .t{color:#69766F;font-size:12px;}
#axiBody .m a{color:#2F6F5E;}
#axiChips{display:flex;gap:6px;padding:0 14px 10px;flex-wrap:wrap;background:#FBFCFB;flex:none;}
#axiChips button{font-size:12px;border:1px solid #E3EAE5;background:#fff;color:#182522;border-radius:999px;padding:6px 11px;cursor:pointer;}
#axiFoot{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #EEF2EF;flex:none;background:#fff;}
#axiIn{flex:1;border:1px solid #E3EAE5;border-radius:10px;padding:9px 11px;font-size:16px;font-family:inherit;resize:none;height:40px;line-height:20px;min-width:0;}
#axiSend{border:none;background:#182522;color:#F8FAF8;border-radius:10px;padding:0 14px;font-size:13px;cursor:pointer;flex:none;}
#axiSend:disabled{opacity:.5;}
html.axiLock,html.axiLock body{overflow:hidden;}
@media (max-width:900px){
  #axiPanel{left:0;right:0;top:0;bottom:0;width:auto;height:100%;max-height:none;border-radius:0;border:none;}
  #axiHead{padding-top:calc(12px + env(safe-area-inset-top));}
  #axiFoot{padding-bottom:calc(10px + env(safe-area-inset-bottom));}
  #axiChips{padding-bottom:calc(10px + env(safe-area-inset-bottom));}
  #axiBody .m{font-size:14px;}
  #axiBubble{right:82px;bottom:24px;}
}
</style>
<button id="axiFab" type="button" aria-label="阿汐"><img src="https://aka.doubaocdn.com/s/DvzS7BLilW" alt="阿汐"></button>
<div id="axiBubble" role="status" aria-live="polite"></div>
<div id="axiPanel" role="dialog" aria-modal="true" aria-label="和阿汐聊天">
  <div id="axiHead"><button class="av" id="axiAvatar" type="button" aria-label="摸摸阿汐"><img src="https://aka.doubaocdn.com/s/DvzS7BLilW" alt=""></button><div><b>阿汐</b><span id="axiSub">站里的事，问我</span></div><button class="clr" id="axiClear" type="button">清空</button><button class="x" id="axiClose" type="button" aria-label="关闭">×</button></div>
  <div id="axiBody"></div>
  <div id="axiChips"><button data-q="破空竞速怎么报名">赛事怎么报名</button><button data-q="最近有什么新帖子">最近帖子</button><button data-q="服务器最近有什么公告">看公告</button></div>
  <div id="axiFoot"><textarea id="axiIn" maxlength="300" placeholder="说点什么…" rows="1"></textarea><button id="axiSend" type="button">发送</button></div>
</div>
<script>
(function(){
  if(window.__axiInit) return; window.__axiInit=1;
  var fab=document.getElementById('axiFab'), panel=document.getElementById('axiPanel'), bub=document.getElementById('axiBubble');
  if(!fab||!panel) return;
  var body=document.getElementById('axiBody'), inp=document.getElementById('axiIn'), send=document.getElementById('axiSend'), sub=document.getElementById('axiSub');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var POKES=['草方块要掉了','别戳头发，会乱','嗯？','痒','再戳就不理你了'];
  var WAITS=['嗯…','唔…','等等哈','让我想想','我找找','翻一下','这题得想一下','在，稍等','让我理理','回忆一下','我去看看','你等下','我想想怎么说','让我捋一下','刚睡醒，缓一下','别急，我琢磨下','这个…','我翻翻小本本','我记得好像','等我想清楚','你这话我得想想','我看看我记的对不对','嗯——','让我组织下语言','先别催','脑子转一下','想想','嗯哼','稍等两秒','翻翻脑子','等我一下下','糟，忘了一半，让我回忆','哎我想起来了','让我数数','这个得慢慢说'];
  function wait(){ return WAITS[Math.floor(Math.random()*WAITS.length)]; }
  var pokes=0, tapT=0, bubT=0, skipType=false;
  var H=[]; try{ H=JSON.parse(sessionStorage.getItem('tst_axi')||'[]')||[]; }catch(e){ H=[]; }
  function token(){ return localStorage.getItem('tst_token')||''; }
  function met(){ try{ return localStorage.getItem('tst_axi_met')==='1'; }catch(e){ return false; } }
  function markMet(){ try{ localStorage.setItem('tst_axi_met','1'); }catch(e){} }
  function save(){ try{ sessionStorage.setItem('tst_axi',JSON.stringify(H.slice(-12))); }catch(e){} }
  function add(role,text){
    var d=document.createElement('div'); d.className='m '+(role==='user'?'u':'a');
    d.textContent=text; body.appendChild(d); body.scrollTop=body.scrollHeight; return d;
  }
  function addHtml(html){
    var d=document.createElement('div'); d.className='m a';
    d.innerHTML=html; body.appendChild(d); body.scrollTop=body.scrollHeight; return d;
  }
  function render(){ body.innerHTML=''; if(!H.length){ add('assistant','我是阿汐。赛事、公告、帖子的事都能问我。'); } H.forEach(function(m){ add(m.role,m.content); }); }
  render();
  function bubble(text, hint, ms){
    bub.innerHTML=''; var b=document.createElement('b'); b.textContent=text; bub.appendChild(b);
    if(hint){ var i=document.createElement('i'); i.textContent=hint; bub.appendChild(i); }
    bub.classList.add('on');
    clearTimeout(bubT); bubT=setTimeout(function(){ bub.classList.remove('on'); }, ms||1900);
  }
  function bounce(){
    fab.classList.remove('poke'); void fab.offsetWidth; fab.classList.add('poke');
    setTimeout(function(){ fab.classList.remove('poke'); }, 540);
  }
  function open(){
    panel.classList.add('on'); fab.classList.add('chat');
    document.documentElement.classList.add('axiLock');
    fit(); loadState();
    setTimeout(function(){ if(window.innerWidth>900) inp.focus(); },160);
  }
  function close(){ panel.classList.remove('on'); fab.classList.remove('chat'); document.documentElement.classList.remove('axiLock'); }
  fab.addEventListener('click',function(e){
    e.preventDefault(); bounce();
    if(panel.classList.contains('on')){ close(); return; }
    var now=Date.now();
    var quick = now - tapT < 2600;
    tapT = now;
    if(met() || quick){ bub.classList.remove('on'); open(); return; }
    pokes++;
    bubble(POKES[(pokes-1)%POKES.length], '再戳一下，进来说话', 2000);
  });
  document.getElementById('axiAvatar').addEventListener('click',function(){
    pokes++;
    var m=document.createElement('div'); m.className='m a'; m.textContent=POKES[(pokes-1)%POKES.length];
    body.appendChild(m); body.scrollTop=body.scrollHeight;
  });
  document.getElementById('axiClose').addEventListener('click',close);
  document.getElementById('axiClear').addEventListener('click',function(){
    var tk=token(); if(!tk) return;
    if(!window.confirm('清掉之前聊过的记录？')) return;
    fetch('/api/axi',{method:'DELETE',headers:{'Authorization':'Bearer '+tk}})
      .then(function(r){return r.json();})
      .then(function(d){ if(d&&d.ok){ H=[]; try{ sessionStorage.removeItem('tst_axi'); }catch(e){} render(); } })
      .catch(function(){});
  });
  window.addEventListener('resize',fit);
  if(window.visualViewport){ window.visualViewport.addEventListener('resize',fit); window.visualViewport.addEventListener('scroll',fit); }
  function fit(){
    if(!panel.classList.contains('on') || window.innerWidth>900){ panel.style.height=''; panel.style.top=''; return; }
    var vv=window.visualViewport; if(!vv) return;
    panel.style.height=vv.height+'px'; panel.style.top=vv.offsetTop+'px';
  }
  function subLabel(d){
    if(d.mode==='friend') return '朋友 · 随便聊';
    if(d.mode==='staff') return '站务对话中';
    if(d.unlimited) return '管理员 · 不限次数';
    if(d.login && typeof d.left==='number') return '今天还能问 '+d.left+' 条';
    return '登录后才能聊';
  }
  function loadState(){
    fetch('/api/axi',{headers:token()?{'Authorization':'Bearer '+token()}:{}})
      .then(function(r){return r.json();})
      .then(function(d){
        if(!d||!d.ok) return;
        sub.textContent = subLabel(d);
        var list = d.history;
        if(!Array.isArray(list)||!list.length) return;
        var lastLocal = H.length ? H[H.length-1].content : '';
        var lastSrv = list[list.length-1].content;
        if(lastLocal===lastSrv && H.length>=list.length) return;
        if(busy) return;
        H = list.slice(-12); save(); render();
      })
      .catch(function(){});
  }
  function needLogin(){
    add('assistant','先登录官网账号，不然只能看不能聊。');
    addHtml('去<a href="/login">登录</a>，回来再点我。');
  }
  function type(el, text, done){
    if(reduce){ el.textContent=text; done(); return; }
    el.textContent=''; el.classList.add('typing'); skipType=false;
    var i=0, n=text.length;
    var step=Math.max(1, Math.round(n/220));
    var t=setInterval(function(){
      if(skipType){ i=n; }
      i=Math.min(n, i+step);
      el.textContent=text.slice(0,i);
      body.scrollTop=body.scrollHeight;
      if(i>=n){ clearInterval(t); el.classList.remove('typing'); done(); }
    }, 26);
  }
  body.addEventListener('click',function(){ skipType=true; });
  document.querySelectorAll('#axiChips button').forEach(function(b){
    b.addEventListener('click',function(){ ask(b.getAttribute('data-q')); });
  });
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>900){ e.preventDefault(); ask(inp.value); } });
  send.addEventListener('click',function(){ ask(inp.value); });
  var busy=false;
  function ask(text){
    text=(text||'').trim(); if(!text||busy) return;
    var tk=token();
    if(!tk){ needLogin(); return; }
    markMet();
    inp.value=''; H.push({role:'user',content:text}); add('user',text); save();
    busy=true; send.disabled=true;
    var tip=add('assistant','…'); tip.className='m a t'; tip.textContent=wait();
    fetch('/api/axi',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({messages:H})})
      .then(function(r){ return r.json(); })
      .then(function(d){
        tip.remove();
        if(d&&d.ok){
          var el=document.createElement('div'); el.className='m a'; body.appendChild(el);
          type(el, d.reply, function(){
            H.push({role:'assistant',content:d.reply}); save();
            sub.textContent = subLabel(d);
          });
          if(d.clear){ H=[{role:'assistant',content:d.reply}]; save(); }
        }
        else if(d&&d.error==='login_required'){ H.pop(); save(); needLogin(); }
        else if(d&&d.error==='quota'){ add('assistant','今天的 '+d.limit+' 条用完了，明天零点再来。急事去 QQ 群 833470853。'); sub.textContent='今天额度已用完'; }
        else if(d&&d.error==='rate'){ add('assistant','你说得太快了，歇一分钟再问。'); }
        else { add('assistant','刚才没接上，等会儿再问一遍。'); }
      })
      .catch(function(){ tip.remove(); add('assistant','网络断了，等会儿再试。'); })
      .then(function(){ busy=false; send.disabled=false; });
  }
  window.axiAsk=ask;
})();
</script>`;
