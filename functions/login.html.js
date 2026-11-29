export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  let html = await res.text();
  const head = '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async defer></script>';
  const box = '<div id="tsBox" style="display:flex;justify-content:center;margin:2px 0 12px"></div>';
  const boot = `<script>
(function(){
var tsToken='',tsWidget=null;
function renderTs(){
 if(!window.turnstile){setTimeout(renderTs,250);return;}
 if(tsWidget!==null)return;
 try{
  tsWidget=turnstile.render('#tsBox',{sitekey:'0x4AAAAAAF87PD8Qrt_rOM15',theme:(document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light'),size:'flexible',callback:function(t){tsToken=t;},'expired-callback':function(){tsToken='';},'error-callback':function(){tsToken='';}});
 }catch(e){setTimeout(function(){tsWidget=null;renderTs();},500);}
}
function resetTs(){tsToken='';try{if(window.turnstile&&tsWidget!==null)turnstile.reset(tsWidget);}catch(e){}}
var rawFetch=window.fetch;
window.fetch=function(u,o){
 try{
  if(o&&o.method==='POST'&&String(u).indexOf('https://theslowtidefk.pages.dev/api')===0&&o.body){
   var b=JSON.parse(o.body);b.turnstile=tsToken||'';o=Object.assign({},o,{body:JSON.stringify(b)});
  }
 }catch(e){}
 return rawFetch.call(window,u,o).then(function(r){resetTs();return r;},function(e){resetTs();throw e;});
};
renderTs();
})();
</script>`;
  if (!html.includes('challenges.cloudflare.com/turnstile')) html = html.replace('</head>', head + '</head>');
  if (!html.includes('id="tsBox"')) html = html.replace('<div class="view show" id="viewLogin">', box + '<div class="view show" id="viewLogin">');
  if (!html.includes('rawFetch')) html = html.replace('</body>', boot + '</body>');
  const h = new Headers(res.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(html, { status: res.status, headers: h });
}
