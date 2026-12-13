export const AXI_HTML = `<style>
#axiFab{position:fixed;right:16px;bottom:16px;width:60px;height:60px;border-radius:50%;border:none;padding:0;background:none;box-shadow:0 6px 18px rgba(24,37,34,.22);cursor:pointer;z-index:99990;overflow:hidden;display:block;transition:transform .18s ease,box-shadow .18s ease;}
#axiFab img{width:100%;height:100%;display:block;object-fit:cover;}
#axiFab:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(24,37,34,.26);}
#axiFab:focus-visible{outline:2px solid #2F6F5E;outline-offset:3px;}
#axiPanel{position:fixed;right:16px;bottom:86px;width:334px;max-width:calc(100vw - 32px);height:452px;max-height:calc(100vh - 120px);background:#fff;border:1px solid #E3EAE5;border-radius:14px;box-shadow:0 18px 48px rgba(24,37,34,.22);display:none;flex-direction:column;overflow:hidden;z-index:99991;}
#axiPanel.on{display:flex;}
#axiHead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #EEF2EF;}
#axiHead img{width:36px;height:36px;display:block;border-radius:50%;}
#axiHead b{font-size:14px;color:#182522;display:block;}
#axiHead span{font-size:11px;color:#69766F;}
#axiHead button{margin-left:auto;border:none;background:none;font-size:18px;line-height:1;color:#69766F;cursor:pointer;}
#axiBody{flex:1;overflow-y:auto;padding:12px 14px;background:#FBFCFB;}
#axiBody .m{max-width:86%;font-size:13px;line-height:1.65;padding:9px 12px;border-radius:12px;margin-bottom:8px;white-space:pre-wrap;word-break:break-word;}
#axiBody .u{margin-left:auto;background:#182522;color:#F8FAF8;border-bottom-right-radius:4px;}
#axiBody .a{background:#fff;border:1px solid #E3EAE5;color:#182522;border-bottom-left-radius:4px;}
#axiBody .t{color:#69766F;font-size:12px;}
#axiChips{display:flex;gap:6px;padding:0 14px 10px;flex-wrap:wrap;background:#FBFCFB;}
#axiChips button{font-size:12px;border:1px solid #E3EAE5;background:#fff;color:#182522;border-radius:999px;padding:5px 10px;cursor:pointer;}
#axiFoot{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #EEF2EF;}
#axiIn{flex:1;border:1px solid #E3EAE5;border-radius:10px;padding:9px 11px;font-size:13px;font-family:inherit;resize:none;height:38px;line-height:20px;}
#axiSend{border:none;background:#182522;color:#F8FAF8;border-radius:10px;padding:0 14px;font-size:13px;cursor:pointer;}
#axiSend:disabled{opacity:.5;}
@media (max-width:520px){#axiPanel{right:8px;left:8px;width:auto;bottom:80px;height:70vh;}#axiFab{right:14px;bottom:14px;width:52px;height:52px;}}
</style>
<button id="axiFab" type="button" aria-label="和阿汐聊天"><img src="https://aka.doubaocdn.com/s/DvzS7BLilW" alt="阿汐"></button>
<div id="axiPanel" role="dialog" aria-label="和阿汐聊天">
  <div id="axiHead"><img src="https://aka.doubaocdn.com/s/DvzS7BLilW" alt=""><div><b>阿汐</b><span>站里的事，问我</span></div><button id="axiClose" type="button" aria-label="关闭">×</button></div>
  <div id="axiBody"></div>
  <div id="axiChips"><button data-q="破空竞速怎么报名">赛事怎么报名</button><button data-q="最近有什么新帖子">最近帖子</button><button data-q="服务器最近有什么公告">看公告</button></div>
  <div id="axiFoot"><textarea id="axiIn" maxlength="300" placeholder="说点什么…"></textarea><button id="axiSend" type="button">发送</button></div>
</div>
<script>
(function(){
  if(window.__axiInit) return; window.__axiInit=1;
  var fab=document.getElementById('axiFab'), panel=document.getElementById('axiPanel');
  if(!fab||!panel) return;
  var body=document.getElementById('axiBody'), inp=document.getElementById('axiIn'), send=document.getElementById('axiSend');
  var H=[]; try{ H=JSON.parse(sessionStorage.getItem('tst_axi')||'[]')||[]; }catch(e){ H=[]; }
  function save(){ try{ sessionStorage.setItem('tst_axi',JSON.stringify(H.slice(-12))); }catch(e){} }
  function add(role,text){
    var d=document.createElement('div'); d.className='m '+(role==='user'?'u':'a');
    d.textContent=text; body.appendChild(d); body.scrollTop=body.scrollHeight; return d;
  }
  function render(){ body.innerHTML=''; if(!H.length){ add('assistant','我是阿汐。赛事、公告、帖子的事都能问我。'); } H.forEach(function(m){ add(m.role,m.content); }); }
  render();
  fab.addEventListener('click',function(e){ e.preventDefault(); panel.classList.toggle('on'); if(panel.classList.contains('on')) setTimeout(function(){ inp.focus(); },120); });
  document.getElementById('axiClose').addEventListener('click',function(){ panel.classList.remove('on'); });
  document.querySelectorAll('#axiChips button').forEach(function(b){ b.addEventListener('click',function(){ ask(b.getAttribute('data-q')); }); });
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); ask(inp.value); } });
  send.addEventListener('click',function(){ ask(inp.value); });
  var busy=false;
  function ask(text){
    text=(text||'').trim(); if(!text||busy) return;
    inp.value=''; H.push({role:'user',content:text}); add('user',text); save();
    busy=true; send.disabled=true;
    var tip=add('assistant','…'); tip.className='m a t'; tip.textContent='阿汐正在看帖子…';
    fetch('/api/axi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:H})})
      .then(function(r){ return r.json(); })
      .then(function(d){
        tip.remove();
        if(d&&d.ok){ H.push({role:'assistant',content:d.reply}); add('assistant',d.reply); save(); }
        else if(d&&d.error==='not_configured'){ add('assistant','我还没接上脑子，站长说这两天给。先看看公告？'); }
        else if(d&&d.error==='rate'){ add('assistant','你说得太快了，歇一分钟再问。'); }
        else { add('assistant','刚才没接上，等会儿再问一遍。'); }
      })
      .catch(function(){ tip.remove(); add('assistant','网络断了，等会儿再试。'); })
      .then(function(){ busy=false; send.disabled=false; });
  }
  window.axiAsk=ask;
})();
</script>`;
