export const SHARE_HTML = `<style>.post-pcard{cursor:pointer;}
[data-annshare]{margin-top:10px;padding:6px 12px;font-size:13px;color:#2E7D6B;border-color:#CFE0DA;background:#fff;}
[data-annshare]:hover{background:#F1F7F4;}
</style>

<style>
#aiSearchCard{margin:0 0 14px;border:1px solid #DCE9E2;background:#EEF5F1;border-radius:14px;padding:12px 14px;}
#aiSearchCard .who{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#2E7D6B;margin-bottom:6px;}
#aiSearchCard .ans{font-size:14px;line-height:1.7;color:#182522;white-space:pre-wrap;word-break:break-word;}
#aiSearchCard .lnk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}
#aiSearchCard .lnk a{font-size:12.5px;color:#2E7D6B;border:1px solid #CFE0DA;background:#fff;border-radius:999px;padding:5px 10px;text-decoration:none;}
#aiSearchCard .more{font-size:12.5px;color:#69766F;margin-top:8px;text-decoration:none;display:inline-block;}
#aiSearchCard .more:hover{color:#182522;}
.search-row{position:relative;}
#aiSuggest{position:absolute;left:0;right:0;top:calc(100% + 6px);background:#fff;border:1px solid #E3EAE5;border-radius:12px;box-shadow:0 12px 30px rgba(24,37,34,.12);overflow:hidden;z-index:60;display:none;}
#aiSuggest.on{display:block;}
#aiSuggest button{display:block;width:100%;text-align:left;padding:10px 14px;border:0;border-bottom:1px solid #F2F6F4;background:#fff;font-size:14px;color:#182522;cursor:pointer;font-family:inherit;}
#aiSuggest button:last-child{border-bottom:0;}
#aiSuggest button[data-on="1"]{background:#EEF5F1;}
</style>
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
</script>
<script>
(function(){
  if(window.__tstAiSearch) return; window.__tstAiSearch=1;
  var API=window.__TST_AI_API||'/api/search';
  var last='', busy=false;

  function box(){
    var r=document.getElementById('globalResults');
    return r?r.parentNode:null;
  }
  function card(){
    var host=box(); if(!host) return null;
    var c=document.getElementById('aiSearchCard');
    if(c && host.contains(c)) return c;
    c=document.createElement('div'); c.id='aiSearchCard';
    var anchor=document.getElementById('globalResults');
    host.insertBefore(c, anchor?anchor:null);
    return c;
  }
  function state(html){
    var c=card(); if(!c) return;
    c.innerHTML=html;
  }
  function esc(t){ return String(t||'').replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m];}); }

  function run(q){
    q=(q||'').trim();
    if(q.length<2) return;
    if(busy || q===last) return;
    last=q; busy=true;
    state('<div class="who">阿汐</div><div class="ans">检索中…</div>');
    var timer=setTimeout(function(){ busy=false; }, 18000);
    fetch(API+'?q='+encodeURIComponent(q),{headers:{'accept':'application/json'}})
      .then(function(r){ return r.json().then(function(d){ return {ok:r.ok,d:d}; }); })
      .then(function(res){
        clearTimeout(timer); busy=false;
        if(!res.ok){
          var msg=(res.d&&res.d.error)||'检索服务返回异常';
          state('<div class="who">阿汐</div><div class="ans">'+esc(msg)+'</div><div class="lnk"><a href="#" data-retry="1">重试</a></div>');
          bindRetry(q);
          return;
        }
        var ans=res.d.answer||'';
        var hits=res.d.hits||[];
        if(!hits.length && !ans){
          state('<div class="who">阿汐</div><div class="ans">站内没有与「'+esc(q)+'」对应的条目。换用更具体的关键词，或到「帮助与反馈」提交。</div>');
          return;
        }
        var html='<div class="who">阿汐</div>';
        if(ans) html+='<div class="ans">'+esc(ans)+'</div>';
        if(hits.length){
          html+='<div class="lnk">';
          for(var i=0;i<Math.min(3,hits.length);i++){
            html+='<a href="'+esc(hits[i].url)+'">'+esc(hits[i].title)+'</a>';
          }
          html+='</div>';
        }
        html+='<a class="more" href="/search.html?q='+encodeURIComponent(q)+'">在搜索页查看全部 '+hits.length+' 条</a>';
        state(html);
      })
      .catch(function(){
        clearTimeout(timer); busy=false;
        state('<div class="who">阿汐</div><div class="ans">请求超时或网络中断。</div><div class="lnk"><a href="#" data-retry="1">重试</a></div>');
        bindRetry(q);
      });
  }

  function bindRetry(q){
    var c=document.getElementById('aiSearchCard'); if(!c) return;
    var b=c.querySelector('[data-retry]'); if(!b) return;
    b.onclick=function(e){ e.preventDefault(); last=''; busy=false; run(q); };
  }

  var sgQ='', sgItems=[], sgIdx=-1, sgTimer=null;
  function sugBox(){
    var row=document.querySelector('.search-row'); if(!row) return null;
    var b=document.getElementById('aiSuggest');
    if(b) return b;
    b=document.createElement('div'); b.id='aiSuggest';
    row.appendChild(b);
    return b;
  }
  function hideSug(){
    var b=document.getElementById('aiSuggest');
    if(b){ b.classList.remove('on'); b.innerHTML=''; }
    sgIdx=-1;
  }
  function renderSug(list){
    var b=sugBox(); if(!b) return;
    sgItems=list||[]; sgIdx=-1;
    if(!sgItems.length){ hideSug(); return; }
    var h='';
    for(var i=0;i<sgItems.length;i++) h+='<button type="button" data-i="'+i+'">'+esc(sgItems[i])+'</button>';
    b.innerHTML=h; b.classList.add('on');
    var bs=b.querySelectorAll('button');
    for(var j=0;j<bs.length;j++){
      bs[j].onmousedown=function(e){ e.preventDefault(); pick(sgItems[+this.getAttribute('data-i')]); };
    }
  }
  function pick(w){
    var i=document.getElementById('globalSearchInput');
    if(i){ i.value=w; i.blur(); }
    hideSug(); run(w);
  }
  function suggest(q){
    q=(q||'').trim();
    if(!q){ hideSug(); return; }
    var b=sugBox(); if(!b) return;
    sgQ=q;
    fetch('/api/suggest?q='+encodeURIComponent(q),{headers:{'accept':'application/json'}})
      .then(function(r){ return r.json(); })
      .then(function(d){ if(sgQ!==q) return; renderSug((d&&d.items)||[]); })
      .catch(function(){ hideSug(); });
  }
  function moveSug(d){
    var b=document.getElementById('aiSuggest');
    if(!b || !sgItems.length) return;
    sgIdx = (sgIdx + d + sgItems.length) % sgItems.length;
    var bs=b.querySelectorAll('button');
    for(var i=0;i<bs.length;i++) bs[i].setAttribute('data-on', i===sgIdx?'1':'0');
  }

  function hook(){
    var i=document.getElementById('globalSearchInput');
    var btn=document.getElementById('globalSearchBtn');
    if(!i) return;
    if(i.getAttribute('data-ai')) return;
    i.setAttribute('data-ai','1');
    i.addEventListener('input',function(){
      if(sgTimer) clearTimeout(sgTimer);
      var v=i.value;
      sgTimer=setTimeout(function(){ suggest(v); },180);
    });
    i.addEventListener('blur',function(){ setTimeout(hideSug,120); });
    i.addEventListener('keydown',function(e){
      if(e.key==='ArrowDown'){ e.preventDefault(); moveSug(1); return; }
      if(e.key==='ArrowUp'){ e.preventDefault(); moveSug(-1); return; }
      if(e.key==='Escape'){ hideSug(); return; }
      if(e.key==='Enter'){
        if(sgIdx>=0 && sgItems[sgIdx]){ e.preventDefault(); pick(sgItems[sgIdx]); return; }
        hideSug();
        setTimeout(function(){ run(i.value); },0);
      }
    });
    if(btn) btn.addEventListener('click',function(){ setTimeout(function(){ run(i.value); },0); });
    var v=new URLSearchParams(location.search).get('q');
    if(v){ i.value=v; run(v); }
  }
  if(document.readyState!=='loading') hook(); else document.addEventListener('DOMContentLoaded',hook);
})();
</script>
`;
