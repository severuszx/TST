// /login 与 /login.html 的 HTML 出口。只做两件事：
// 1) 人机验证挂了的时候不把人锁在门外（后端已改成能验就验 + 限流兜底）；
// 2) 验证没加载出来时，在提示区写清楚是网络拦了脚本。
// 不往页面里塞第二套初始化脚本。
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const res = await context.env.ASSETS.fetch(new Request(url.toString(), context.request));
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  let html = await res.text();

  const oldBlock = "if(!tsToken){ $('loginHint').textContent='请先完成上方人机验证'; renderTs(); return; }";
  const newBlock = "if(!tsToken && !window.__tsDown){ $('loginHint').textContent='人机验证还没出来，等一下再登；不出来就输密码直接登'; renderTs(); return; }";
  if (html.indexOf(oldBlock) >= 0) html = html.replace(oldBlock, newBlock);

  const oldErr = "'error-callback':function(){ tsToken=''; }";
  const newErr = "'error-callback':function(){ tsToken=''; window.__tsDown=1; var _h=document.getElementById('loginHint'); if(_h && !_h.textContent){ _h.textContent='人机验证没加载出来，多半是网络拦了 challenges.cloudflare.com，换成流量或关掉代理再试；这次直接输密码也能登。'; } }";
  if (html.indexOf(oldErr) >= 0) html = html.replace(oldErr, newErr);

  const h = new Headers(res.headers);
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(html, { status: res.status, headers: h });
}
