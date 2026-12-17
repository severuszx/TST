export const SHARE_HTML = `<style>.post-pcard{cursor:pointer;}
[data-annshare]{margin-top:10px;padding:6px 12px;font-size:13px;color:#2E7D6B;border-color:#CFE0DA;background:#fff;}
[data-annshare]:hover{background:#F1F7F4;}
</style>
<style>
#tstSearchEntry{position:fixed;left:14px;bottom:16px;z-index:99989;display:inline-flex;align-items:center;gap:6px;padding:7px 12px 7px 10px;border-radius:999px;background:#fff;border:1px solid #E3EAE5;color:#182522;font-size:12.5px;line-height:1;font-weight:500;box-shadow:0 6px 18px rgba(24,37,34,.14);cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent;}
#tstSearchEntry:active{transform:scale(.97);}
#tstSearchEntry svg{width:13px;height:13px;display:block;flex:none;}
@media (max-width:900px){#tstSearchEntry{bottom:calc(16px + env(safe-area-inset-bottom));}}
</style>
<a id="tstSearchEntry" href="/search.html" aria-label="站内搜索"><svg viewBox="0 0 16 16" fill="none" stroke="#182522" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4 14 14" stroke-linecap="round"/></svg><span>搜索</span></a>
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
      var nmEl=bar?bar.querySelector('b'):null;
      if(!nmEl) continue;
      c.setAttribute('data-tstava','1');
      var pid=c.getAttribute('data-pid')||'';
      var nm=(nmEl.textContent||'').trim();
      var grp=document.createElement('span');
      grp.style.cssText='display:inline-flex;align-items:center;gap:8px;min-width:0;';
      bar.insertBefore(grp,nmEl);
      grp.appendChild(makeAva(pid,nm));
      grp.appendChild(nmEl);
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
