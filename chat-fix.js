/* 阿汐对话接口兜底：超时一次、失败后重试一次、非 JSON 响应转成可读结论、失败文案改为可执行 */
(function () {
  'use strict';
  var ENDPOINT = '/api/axi';
  var TIMEOUT = 45000;
  var BUSY = '阿汐这次没有按时返回。已自动重试一次；仍失败请把发生时间与刚才发送的内容提交到反馈页，会按接口故障排查。';
  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;

  function isChat(url) {
    try {
      var u = new URL(url, location.href);
      return u.pathname === ENDPOINT;
    } catch (e) { return false; }
  }

  function call(input, init) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, TIMEOUT);
    var opts = Object.assign({}, init || {}, { signal: ctl.signal });
    return nativeFetch(input, opts).then(function (r) {
      clearTimeout(timer);
      var ct = (r.headers.get('content-type') || '').toLowerCase();
      if (ct.indexOf('json') >= 0) return { res: r };
      return r.text().then(function (t) {
        return { bad: true, status: r.status, body: (t || '').slice(0, 120) };
      }, function () { return { bad: true, status: r.status, body: '' }; });
    }, function (e) {
      clearTimeout(timer);
      return { bad: true, status: 0, err: (e && e.name) || '连接中断' };
    });
  }

  function wrap(input, init) {
    return call(input, init).then(function (a) {
      if (a.res) return a.res;
      var first = a.status ? ('HTTP ' + a.status) : (a.err || '连接中断');
      return new Promise(function (resolve) {
        setTimeout(function () { resolve(call(input, init)); }, 900);
      }).then(function (b) {
        if (b.res) return b.res;
        var second = b.status ? ('HTTP ' + b.status) : (b.err || '连接中断');
        return new Response(JSON.stringify({
          ok: false,
          error: 'upstream_down',
          msg: first + ' / 重试后 ' + second
        }), { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } });
      });
    });
  }

  if (nativeFetch && !window.__chatFix) {
    window.__chatFix = true;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : ((input && input.url) || '');
      if (!isChat(url)) return nativeFetch(input, init);
      return wrap(input, init);
    };
  }

  function fixText(el) {
    if (!el) return;
    var t = (el.textContent || '').trim();
    if (t === '网络断了，等会儿再试。' || t === '刚才没接上，等会儿再问一遍。') el.textContent = BUSY;
  }

  function scan() {
    var body = document.getElementById('axiBody');
    if (!body) return;
    var ms = body.querySelectorAll('.m.a');
    for (var i = 0; i < ms.length; i++) fixText(ms[i]);
  }

  function watch() {
    var body = document.getElementById('axiBody');
    if (!body || body.__chatFixWatched) return;
    body.__chatFixWatched = true;
    new MutationObserver(scan).observe(body, { childList: true, subtree: true });
    scan();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
  window.addEventListener('load', function () { watch(); setTimeout(watch, 1500); });
})();