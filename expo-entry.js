/* 导航入口：把机械博览会挂到「更多」菜单，避免改动 index.html 本体 */
(function () {
  'use strict';
  function add() {
    var mm = document.getElementById('moreMenu');
    if (!mm || mm.querySelector('[data-nav="expo"]')) return;
    var a = document.createElement('a');
    a.className = 'nav-link';
    a.setAttribute('data-nav', 'expo');
    a.href = '/expo.html';
    a.textContent = '机械博览会';
    mm.appendChild(a);
    var drawer = document.querySelector('#tstDrawer .list');
    if (drawer && !drawer.querySelector('[data-nav="expo"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-nav', 'expo');
      b.textContent = '机械博览会';
      b.onclick = function () { location.href = '/expo.html'; };
      drawer.appendChild(b);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
  setTimeout(add, 800);
})();
