/* 阿汐对话接口兜底：超时重试一次、非 JSON 响应翻译成可读结论、失败文案改为可执行 */
(function () {
  'use strict';
  var ENDPOINT = '/api/axi';
  var TIMEOUT = 45000;
  var BUSY = '阿汐这次没有按时返回。已自动重试一次；若仍失败，把当前时间与你提交的内容发到反馈页，会按接口故障排查。';

  function isChat(url) {
    try {
      var u = new URL(url, location.href);
      return u.pathname === ENDPOINT;
    } catch (e) { return false; }
  }

  function once(input, init) {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, TIMEOUT);
    var opts = Object.assign({}, init || {}, { signal: ctl.signal });
    return fetch(input, opts).then(function (r) {
      clearTimeout(t);
      var ct = (r.headers.get('content-type') || '').toLowerCase();
      if (ct.indexOf('json') < 0) {
        return { bad: true, status: r.status };
      }
      return { res: r };
    }, function (e) {
      clearTimeout(t);
      return { bad: true, status: 0, err: e && e.name };
    });
  }

  if (typeof window.fetch === 'function' && !window.__chatFix) {
    window.__chatFix = true;
    var orig = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      if (!isChat(url)) return orig(input, init);
      return once(input, init).then(function (a) {
        if (a.res) return a.res;
        var detail = a.status ? ('HTTP ' + a.status) : (a.err || '连接中断');
        return new Promise(function (resolve) {
          setTimeout(function () { resolve(once(input, init)); }, 700);
        }).then(function (b) {
          if (b.res) return b.res;
          var d2 = b.status ? ('HTTP ' + b.status) : (b.err || '连接中断');
          return new Response(JSON.stringify({ ok: false, error: 'upstream_down', msg: detail + ' / 重试后 ' + d2 }), {
            status: 502,
            headers: { 'content-type': 'application/json' }
          });
        });
      });
    };
  }

  function fixText(el) {
    if (!el) return;
    var t = (el.textContent || '').trim();
    if (t === '网络断了，等会儿再试。' || t === '刚才没接上，等会儿再问一遍。') {
      el.textContent = BUSY;
    }
  }

  function scan() {
    var body = document.getElementById('axiBody');
    if (!body) return;
    var ms = body.querySelectorAll('.m.a');
    for (var i = 0; i < ms.length; i++) fixText(ms[i]);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var body = document.getElementById('axiBody');
    if (!body) return;
    new MutationObserver(function () { scan(); }).observe(body, { childList: true, subtree: true });
  });
})();
