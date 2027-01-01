/* AI 作品页交互：目录切换、按需加载预览、复制提示词 */
(function () {
  'use strict';
  var toastEl = document.getElementById('wkToast');
  var toastTimer = 0;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? okMsg : '复制失败，请展开提示词后长按全选复制');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }

  var navItems = Array.prototype.slice.call(document.querySelectorAll('.wk-nav-item'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.wk-panel'));

  function selectWork(id, scrollToDetail) {
    var found = false;
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === id;
      p.hidden = !on;
      if (on) found = true;
    });
    if (!found) return;
    navItems.forEach(function (b) {
      var on = b.getAttribute('data-target') === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (history.replaceState) history.replaceState(null, '', '#w=' + encodeURIComponent(id));
    if (scrollToDetail && window.innerWidth <= 860) {
      var detail = document.getElementById('wkDetail');
      if (detail && detail.scrollIntoView) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  navItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectWork(btn.getAttribute('data-target'), true);
    });
  });

  if (panels.length) {
    var m = /[#&]w=([^&]+)/.exec(location.hash || '');
    var initial = m ? decodeURIComponent(m[1]) : panels[0].getAttribute('data-panel');
    selectWork(initial, false);
  }
  window.addEventListener('hashchange', function () {
    var m = /[#&]w=([^&]+)/.exec(location.hash || '');
    if (m) selectWork(decodeURIComponent(m[1]), false);
  });

  panels.forEach(function (root) {
    var previewUrl = root.getAttribute('data-preview') || '';
    if (!previewUrl) return;
    var frame = null;

    var stateEl = root.querySelector('.wk-state');
    var stage = root.querySelector('.wk-stage');
    var poster = root.querySelector('.wk-poster');
    var mainBtn = root.querySelector('[data-act="preview"]');

    function setState(text) {
      if (stateEl) stateEl.textContent = text;
    }

    function loadPreview() {
      if (!stage) return;
      if (!frame) {
        frame = document.createElement('iframe');
        frame.title = '作品实时预览';
        frame.setAttribute('allow', 'fullscreen; autoplay');
        frame.addEventListener('load', function () {
          if (!frame || !frame.getAttribute('src')) return;
          setState('已加载');
          if (poster) poster.style.display = 'none';
          if (mainBtn) mainBtn.textContent = '重新加载场景';
        });
        stage.appendChild(frame);
      }
      setState('加载中');
      frame.src = previewUrl + (previewUrl.indexOf('?') >= 0 ? '&' : '?') + 'embed=1&t=' + Date.now();
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-act="preview"], [data-act="load"]'), function (btn) {
      btn.addEventListener('click', function () {
        loadPreview();
        var viewer = root.querySelector('.wk-viewer');
        if (btn.getAttribute('data-act') === 'preview' && viewer && viewer.scrollIntoView) {
          viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-act="copy"]'), function (btn) {
      btn.addEventListener('click', function () {
        var pre = root.querySelector('.wk-prompt pre');
        if (!pre) return;
        copyText(pre.textContent.replace(/^\n+/, ''), '提示词已复制');
      });
    });
  });
})();
