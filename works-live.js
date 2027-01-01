/* AI 作品页交互：按需加载预览、复制提示词 */
(function () {
  'use strict';
  var PREVIEW_URL = 'https://aka.doubaocdn.com/s/WHGxV5e1Vc';
  var frame = null;
  var loaded = false;
  var toastEl = document.getElementById('wkToast');
  var toastTimer = 0;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  function setState(text) {
    var el = document.getElementById('wkState');
    if (el) el.textContent = text;
  }

  function loadPreview() {
    var stage = document.getElementById('wkStage');
    if (!stage) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = '汐岸站实时三维场景';
      frame.setAttribute('allow', 'fullscreen; autoplay');
      frame.addEventListener('load', function () {
        if (!frame || !frame.getAttribute('src')) return;
        loaded = true;
        setState('已加载');
        var poster = document.getElementById('wkPoster');
        if (poster) poster.style.display = 'none';
        var btn = document.getElementById('togglePreview');
        if (btn) btn.textContent = '重新加载场景';
      });
      stage.appendChild(frame);
    }
    setState('加载中');
    frame.src = PREVIEW_URL + (PREVIEW_URL.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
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
  }

  function copyPrompt() {
    var el = document.getElementById('promptText');
    if (!el) return;
    copyText(el.textContent.replace(/^\n+/, ''), '提示词已复制');
  }

  var loadBtn = document.getElementById('loadPreview');
  if (loadBtn) loadBtn.addEventListener('click', loadPreview);
  var toggleBtn = document.getElementById('togglePreview');
  if (toggleBtn) toggleBtn.addEventListener('click', function () {
    loadPreview();
    var viewer = document.getElementById('wkViewer');
    if (viewer && viewer.scrollIntoView) viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  var c1 = document.getElementById('copyPrompt');
  var c2 = document.getElementById('copyPrompt2');
  if (c1) c1.addEventListener('click', copyPrompt);
  if (c2) c2.addEventListener('click', copyPrompt);
})();
