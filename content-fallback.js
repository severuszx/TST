/* 数据接口超时统一与未载入状态兜底
   1. 对 /api/* 与三个数据后端统一 8 秒超时，避免请求永久挂起；
   2. 公告、动态等容器在超时后给出具体原因、缓存情况与重新读取入口。 */
(function () {
  'use strict';
  if (window.__tstCF) return;
  window.__tstCF = 1;

  var TIMEOUT = 8000;
  var HOSTS = ['theslowtidefk.pages.dev', 'tst-server-site.pages.dev'];
  var lastFail = '';
  var rawFetch = window.fetch;

  function needPatch(url) {
    if (!url) return false;
    if (url.indexOf('/api/') === 0) return true;
    if (url.indexOf(location.origin + '/api/') === 0) return true;
    for (var i = 0; i < HOSTS.length; i++) {
      if (url.indexOf(HOSTS[i]) >= 0) return true;
    }
    return false;
  }

  window.fetch = function (input, init) {
    init = init || {};
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!needPatch(url) || init.signal) return rawFetch.apply(window, arguments);
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, TIMEOUT);
    init.signal = ctl.signal;
    return rawFetch.call(window, input, init).then(function (r) {
      clearTimeout(timer);
      if (r.status >= 500) lastFail = 'http_' + r.status;
      return r;
    }, function (e) {
      clearTimeout(timer);
      lastFail = (e && e.name === 'AbortError') ? 'timeout' : 'network';
      throw e;
    });
  };

  function cacheInfo() {
    try {
      var raw = localStorage.getItem('tst_site_cache');
      if (!raw) return '本机无可用缓存。';
      var d = JSON.parse(raw);
      var n = (d.announcements || []).length;
      var f = (d.feeds || []).length;
      return '本机缓存可用：公告 ' + n + ' 条、官方动态 ' + f + ' 条，更新时间以缓存写入时为准。';
    } catch (e) {
      return '本机缓存读取失败。';
    }
  }

  function reasonText() {
    if (lastFail === 'timeout') return '数据接口在 8 秒内未返回，请求已中止。';
    if (lastFail === 'network') return '请求未到达数据接口，可能为网络中断或域名被拦截。';
    if (lastFail.indexOf('http_') === 0) return '数据接口返回状态 ' + lastFail.slice(5) + '，服务端暂不可用。';
    return '数据接口未返回可用数据。';
  }

  var TARGETS = [
    { sel: '#noticeList', name: '公告', key: 'notice' },
    { sel: '#postList', name: '动态', key: 'feed' },
    { sel: '#marketList', name: '交易所', key: 'market' },
    { sel: '#rankList', name: '排行榜', key: 'rank' }
  ];

  function isStuck(node) {
    if (!node.children.length) return true;
    if (node.querySelector('[data-cf]')) return true;
    var t = (node.textContent || '').replace(/\s+/g, '');
    return /加载中|数据加载失败|加载失败|请刷新重试|稍后刷新/.test(t);
  }

  function buildCard(name, key) {
    var box = document.createElement('div');
    box.className = 'empty-hint';
    box.setAttribute('data-cf', '1');
    box.style.textAlign = 'left';
    box.innerHTML = '<b>' + name + '未载入</b>'
      + '<div style="margin-top:6px;line-height:1.8;">' + reasonText() + '</div>'
      + '<div style="margin-top:4px;line-height:1.8;">' + cacheInfo() + '</div>'
      + '<div style="margin-top:12px;"><button class="btn" type="button" data-cf-retry="' + key + '">重新读取</button></div>';
    var btn = box.querySelector('[data-cf-retry]');
    btn.onclick = function () {
      btn.disabled = true;
      btn.textContent = '正在重新读取';
      if (key === 'notice' && typeof window.loadData === 'function') {
        Promise.resolve(window.loadData()).then(function () {
          setTimeout(function () { check(true); }, 900);
        }, function () {
          setTimeout(function () { check(true); }, 900);
        });
        return;
      }
      location.reload();
    };
    return box;
  }

  var armedAt = Date.now();
  function check(force) {
    if (!force && Date.now() - armedAt < TIMEOUT) return;
    for (var i = 0; i < TARGETS.length; i++) {
      var node = document.querySelector(TARGETS[i].sel);
      if (!node) continue;
      var exist = node.querySelector('[data-cf]');
      if (!isStuck(node)) {
        if (exist) exist.remove();
        continue;
      }
      if (exist) continue;
      node.innerHTML = '';
      node.appendChild(buildCard(TARGETS[i].name, TARGETS[i].key));
    }
  }

  var ticks = 0;
  var timer = setInterval(function () {
    ticks++;
    check(false);
    if (ticks > 12) clearInterval(timer);
  }, 2500);

  window.addEventListener('online', function () { armedAt = 0; check(true); });
})();
