// /login 与 /login.html 的 HTML 出口。
// 作用：移除 Cloudflare Turnstile 脚本与旧渲染逻辑，替换为站内自研图形验证（/api/challenge）。
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  let html = await res.text();
  html = html.replace(/<script src="https:\/\/challenges\.cloudflare\.com[^"]*"[^>]*><\/script>\s*/g, '');

  const WIDGET = `  var tsToken='', chId='', chExp=0, chNonce=0, chMask=0, chBusy=false;
  function fnv(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=(h+((h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24)))>>>0}return h>>>0}
  function chState(t){var e=document.getElementById('chState');if(e)e.textContent=t;}
  function loadChallenge(){
    tsToken=''; chId=''; chBusy=true; chState('正在生成图形验证');
    fetch('/api/challenge',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
      chId=d.id; chExp=d.exp; chMask=(1<<d.bits)-1;
      var box=document.getElementById('tsBox');
      box.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center">'+d.svg+
        '<input id="chAns" maxlength="4" autocomplete="off" spellcheck="false" placeholder="图中字符" style="width:104px;height:40px;border:1px solid var(--border);border-radius:10px;background:var(--card);color:var(--text);text-align:center;letter-spacing:3px;font-size:15px">'+
        '<button id="chGo" type="button" style="height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--border);background:var(--primary);color:#fff;font-size:13px;cursor:pointer">确认</button>'+
        '<button id="chRe" type="button" style="height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text-secondary);font-size:13px;cursor:pointer">换一张</button></div>'+
        '<div id="chState" style="margin-top:6px;text-align:center;font-size:12px;color:var(--text-secondary)">输入图中 4 个字符</div>';
      chBusy=false;
      chNonce=Math.floor(Math.random()*1048576);
      while((fnv(chId+':'+chNonce)&chMask)!==0) chNonce++;
      document.getElementById('chRe').onclick=function(){loadChallenge();};
      document.getElementById('chGo').onclick=function(){
        var ans=(document.getElementById('chAns').value||'').trim().toUpperCase();
        if(ans.length!==4){chState('需填满 4 个字符');return;}
        chBusy=true; chState('正在校验');
        fetch('/api/challenge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:chId,ans:ans,nonce:chNonce,exp:chExp})})
          .then(function(r){return r.json();})
          .then(function(d){
            if(d && d.ok){tsToken=d.token;chState('验证通过');}
            else{tsToken='';chState((d&&d.msg)||'校验未通过，换一张重试');loadChallenge();}
            chBusy=false;
          })
          .catch(function(){tsToken='';chBusy=false;window.__tsDown=1;chState('验证服务不可达，可改用密码登录');});
      };
    }).catch(function(){
      chBusy=false; window.__tsDown=1;
      document.getElementById('tsBox').innerHTML='<div style="font-size:12px;color:var(--text-secondary)">图形验证服务不可达，可改用密码登录</div>';
    });
  }
  function resetTs(){ tsToken=''; loadChallenge(); }
  loadChallenge();
`;

  const start = html.indexOf("  var tsToken='', tsWidget=null;");
  if (start >= 0) {
    const endMark = '\n  renderTs();\n';
    const end = html.lastIndexOf(endMark);
    if (end > start) {
      html = html.slice(0, start) + WIDGET + html.slice(end + endMark.length - 1);
    }
  }

  html = html.replace(/if\(!tsToken && !window\.__tsDown\)\{[^}]*\}/, "if(!tsToken && !window.__tsDown){ $('loginHint').textContent='先完成图形验证再登录'; }");
  html = html.replace(/'\u4eba\u673a\u9a8c\u8bc1\u6ca1\u52a0\u8f7d\u51fa\u6765[^']*'/g, "'图形验证没有加载出来，请点「换一张」重试；仍失败可改用密码登录。'");
  html = html.replace("if(/\u4eba\u673a\u9a8c\u8bc1|turnstile|captcha/i.test(m)||/captcha|turnstile/i.test(c)){",
    "if(/\u4eba\u673a\u9a8c\u8bc1|\u63d0\u4ea4\u8fc7\u5feb|challenge/i.test(m)||/challenge/i.test(c)){");
  html = html.replace(/\u5e38\u89c1\u539f\u56e0\uff1a\u7f51\u7edc\u6216\u4ee3\u7406\u62e6\u622a\u4e86\u9a8c\u8bc1\u811a\u672c[^']*/,
    "\u5b57\u7b26\u8f93\u5165\u9519\u8bef\u6216\u9a8c\u8bc1\u5df2\u8fc7\u671f\u3002\u70b9\u300c\u6362\u4e00\u5f20\u300d\u91cd\u65b0\u53d6\u56fe\u540e\u8f93\u5165\uff1b\u8fde\u7eed\u5931\u8d25\u4e09\u6b21\u4f1a\u89e6\u53d1\u9891\u7387\u9650\u5236\u3002");

  const h = new Headers(res.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(html, { status: res.status, headers: h });
}
