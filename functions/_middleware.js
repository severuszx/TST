const HTML_PATHS = new Set(['/', '/index.html']);
const LOGIN_PATHS = new Set(['/login', '/login.html']);
const DEADLINE_TAG = '/vote-deadline.js?v=3';
let CACHE = { key: '', html: '' };
let LOGIN_CACHE = { key: '', html: '' };

function patchLogin(html) {
  const oldBlock = "if(!tsToken){ $('loginHint').textContent='请先完成上方人机验证'; renderTs(); return; }";
  const newBlock = "if(!tsToken && !window.__tsDown){ $('loginHint').textContent='人机验证还没出来，等一下再登；一直不出来就直接输密码登'; renderTs(); return; }";
  const oldErr = "'error-callback':function(){ tsToken=''; }";
  const newErr = "'error-callback':function(){ tsToken=''; window.__tsDown=1; var _h=document.getElementById('loginHint'); if(_h && !_h.textContent){ _h.textContent='人机验证没加载出来，多半是网络拦了 challenges.cloudflare.com。换流量或关代理再试；这次直接输密码也能登。'; } }";
  if (html.indexOf(oldBlock) >= 0) html = html.replace(oldBlock, newBlock);
  if (html.indexOf(oldErr) >= 0) html = html.replace(oldErr, newErr);
  return html;
}

function injectDeadline(html) {
  if (html.indexOf(DEADLINE_TAG) >= 0) return html;
  const tag = '<script src="' + DEADLINE_TAG + '" defer></script>\n';
  if (html.indexOf('/vote-deadline.js') >= 0) return html.replace(/\/vote-deadline\.js(\?[^"'\s>]*)?/g, DEADLINE_TAG);
  if (html.indexOf('</head>') >= 0) return html.replace('</head>', tag + '</head>');
  return html + tag;
}

const HERO_TAG = 'data-slide="emblem-1229004"';

function injectHero(html) {
  if (html.indexOf(HERO_TAG) >= 0) return html;
  const anchor = '<div class="slide-item"><img src="ad3.jpg" alt="轮播图3" loading="lazy"></div>';
  if (html.indexOf(anchor) < 0) return html;
  const slide = '<div class="slide-item" data-slide="emblem-1229004"><img src="https://aka.doubaocdn.com/s/Dh9nVJHy5O" alt="玩家 UID 1229004 用金块在出生点搭出的党徽" loading="lazy"></div>';
  return html.replace(anchor, anchor + '\n\n' + slide);
}

export async function onRequest(context) {
  const { request, next } = context;
  let pathname = '/';
  try { pathname = new URL(request.url).pathname; } catch (e) {}

  if (LOGIN_PATHS.has(pathname)) {
    const res = await next();
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/html')) return res;
    const tag = res.headers.get('etag') || '';
    if (tag && LOGIN_CACHE.key === tag && LOGIN_CACHE.html && LOGIN_CACHE.html.indexOf(DEADLINE_TAG) >= 0) {
      const hc = new Headers(res.headers);
      hc.delete('content-length');
      hc.set('cache-control', 'no-store');
      return new Response(LOGIN_CACHE.html, { status: res.status, statusText: res.statusText, headers: hc });
    }
    try {
      const html = injectDeadline(patchLogin(await res.text()));
      const headers = new Headers(res.headers);
      headers.delete('content-length');
      headers.set('content-type', 'text/html; charset=utf-8');
      headers.set('cache-control', 'no-store');
      if (tag) LOGIN_CACHE = { key: tag, html: html };
      return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
    } catch (e) {
      return res;
    }
  }

  if (!HTML_PATHS.has(pathname)) return next();

  const res = await next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;

  const tag = res.headers.get('etag') || '';
  if (tag && CACHE.key === tag && CACHE.html && CACHE.html.indexOf(DEADLINE_TAG) >= 0 && CACHE.html.indexOf('/vote-widget.js?v=') >= 0 && CACHE.html.indexOf(HERO_TAG) >= 0) {
    const hc = new Headers(res.headers);
    hc.delete('content-length');
    hc.set('cache-control', 'no-store');
    return new Response(CACHE.html, { status: res.status, statusText: res.statusText, headers: hc });
  }

  try {
    let html = await res.text();
    if (html.indexOf('/vote-widget.js?v=') < 0) {
      if (html.indexOf('/vote-widget.js') >= 0) {
        html = html.replace('/vote-widget.js', '/vote-widget.js?v=2');
      } else {
        html = html.replace('</head>', '<script>window.TST_VOTE_API="/vote-api";</script>\n<script src="/vote-widget.js?v=2" defer></script>\n</head>');
      }
    }
    html = injectHero(injectDeadline(html));
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'no-store');
    if (tag) CACHE = { key: tag, html: html };
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
