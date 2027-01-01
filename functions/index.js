import { fixCopy } from './_copy_fix.js';

const V = '20270101b';
const LIVE_TAG = '/vote-live.js?v=20270101b';
const SKIN_GUARD = '<script>(function(){try{if(/(^|[?&])(embed|client|app)=1/.test(location.search))document.documentElement.className+=" tst-ai-client"}catch(e){}})();</script>\n'
  + '<style id="aiClientGuard">html.tst-ai-client body #ai .ai-head{visibility:hidden;animation:tstHeadIn 0s linear .6s forwards}'
  + '@keyframes tstHeadIn{to{visibility:visible}}'
  + 'html.tst-ai-client body #ai .ai-head.tst-ready{visibility:visible;animation:none}</style>';
const FONT_HEAD = '<link rel="stylesheet" href="/tst-ui-deai.css?v=' + V + '">\n'
  + '<script src="/content-fallback.js?v=' + V + '"></script>\n'
  + '<script src="/expo-enter.js?v=' + V + '"></script>\n'
  + '<script src="/font-state.js?v=' + V + '"></script>';
const FONT_BODY = '<script src="/font-live.js?v=' + V + '"></script>\n'
  + '<script src="/settings-search.js?v=' + V + '"></script>\n'
  + '<script src="/settings-privacy.js?v=' + V + '"></script>\n'
  + '<script src="/expo-page.js?v=' + V + '"></script>\n'
  + '<script src="/expo-gate.js?v=' + V + '"></script>\n'
  + '<script src="/expo-entry.js?v=' + V + '"></script>\n'
  + '<script src="/expo-promo.js?v=' + V + '"></script>\n'
  + '<script src="/expo-hash-sync.js?v=' + V + '"></script>\n'
  + '<script src="/feedback-page.js?v=' + V + '"></script>\n'
  + '<script src="/jubao-page.js?v=' + V + '"></script>\n'
  + '<script src="/chat-fix.js?v=' + V + '"></script>\n'
  + '<script src="/servers-page.js?v=' + V + '"></script>\n'
  + '<script src="/event-fix.js?v=' + V + '"></script>\n'
  + '<script src="/mail-page.js?v=' + V + '"></script>\n'
  + '<script src="/device-entry.js?v=' + V + '"></script>\n'
  + '<script src="/works-entry.js?v=' + V + '"></script>\n';
const AI_SCRIPTS = '<script src="/ai-core.js?v=' + V + '"></script>\n'
  + '<script src="/ai-page.js?v=' + V + '"></script>\n'
  + '<script src="/ai-lock.js?v=' + V + '"></script>\n'
  + '<script src="/ai-ui.js?v=' + V + '"></script>\n'
  + '<script src="/ai-extra.js?v=' + V + '"></script>\n'
  + '<script src="/ai-client.js?v=' + V + '"></script>\n';

function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function injectLive(html) {
  if (html.indexOf('/vote-live.js') >= 0) return html;
  const i = html.lastIndexOf('</body>');
  if (i < 0) return html;
  return html.slice(0, i) + '<script src="' + LIVE_TAG + '"></script>\n' + html.slice(i);
}

function injectFont(html, withAI) {
  if (html.indexOf('/font-state.js') >= 0) return html;
  let out = html;
  const m = /<head[^>]*>/i.exec(out);
  if (m) {
    const at = m.index + m[0].length;
    out = out.slice(0, at) + SKIN_GUARD + FONT_HEAD + out.slice(at);
  }
  const b = out.lastIndexOf('</body>');
  if (b >= 0) out = out.slice(0, b) + FONT_BODY + (withAI ? AI_SCRIPTS : '') + out.slice(b);
  return out;
}

export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  try {
    let isClientAI = false;
    try { isClientAI = new URL(context.request.url).searchParams.get('client') === '1'; } catch (e) {}
    const html = injectFont(injectLive(fixCopy(await res.text())), isClientAI);
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.set('content-type', 'text/html; charset=utf-8');
    const tag = '"tst-' + hash(html) + '"';
    headers.set('etag', tag);
    headers.set('cache-control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    if (context.request.headers.get('if-none-match') === tag) {
      return new Response(null, { status: 304, statusText: 'Not Modified', headers: headers });
    }
    return new Response(html, { status: res.status, statusText: res.statusText, headers: headers });
  } catch (e) {
    return res;
  }
}
