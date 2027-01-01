/* AI 作品页入口：写入导航、抽屉与底部链接 */
(function () {
  'use strict';
  var HREF = '/works';
  function link(cls, text) {
    var a = document.createElement('a');
    a.href = HREF;
    if (cls) a.className = cls;
    a.textContent = text || 'AI 作品';
    a.setAttribute('data-nav', 'works');
    return a;
  }
  function add() {
    var mm = document.getElementById('moreMenu');
    if (mm && !mm.querySelector('a[data-nav="works"]')) {
      var b = link('nav-link');
      b.style.textDecoration = 'none';
      b.style.display = 'inline-flex';
      b.style.alignItems = 'center';
      mm.appendChild(b);
    }
    var mn = document.getElementById('mainNav');
    if (mn && !mn.querySelector('a[data-nav="works"]')) {
      var b2 = link('nav-link');
      b2.style.textDecoration = 'none';
      mn.appendChild(b2);
    }
    var dr = document.querySelector('#tstDrawer .list');
    if (dr && !dr.querySelector('a[data-nav="works"]')) {
      var a3 = link('');
      a3.style.cssText = 'display:block;padding:12px 14px;border-radius:10px;text-decoration:none;color:inherit;font-size:15px;';
      dr.appendChild(a3);
    }
    var md = document.querySelector('#mobileDrawer .drawer-list');
    if (md && !md.querySelector('a[data-nav="works"]')) {
      var a4 = link('nav-link');
      a4.style.textDecoration = 'none';
      md.appendChild(a4);
    }
    var foot = document.querySelector('.footer-links');
    if (foot && !foot.querySelector('a[href="/works"]')) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="/works">AI 作品</a>';
      foot.appendChild(li);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
  window.addEventListener('load', add);
  document.addEventListener('click', function () { setTimeout(add, 400); }, true);
})();
