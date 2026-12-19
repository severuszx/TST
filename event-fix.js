/* 破空竞速 S1：报名截止延期，开赛时间未定。仅改展示文本，不触碰报名逻辑 */
(function () {
  'use strict';
  var OPEN_UNTIL = '12-28 22:00';
  var DONE = 0;

  function fixFacts() {
    var card = document.getElementById('skysprint');
    if (!card) return;
    var items = card.querySelectorAll('.ss-facts > div');
    if (items.length >= 2) {
      var a = items[0].querySelector('b');
      var b = items[1].querySelector('b');
      if (a && a.textContent.indexOf('12-28') < 0) a.textContent = OPEN_UNTIL;
      if (b && b.textContent.indexOf('待定') < 0) b.textContent = '待定';
      DONE = 1;
    }
  }

  function fixText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node, hits = [];
    while ((node = walker.nextNode())) {
      var t = node.nodeValue;
      if (!t) continue;
      if (t.indexOf('12-19 22:00') >= 0 || t.indexOf('2026-12-19 22:00') >= 0 || t.indexOf('12-20 15:00') >= 0 || t.indexOf('2026-12-20 15:00') >= 0) hits.push(node);
    }
    hits.forEach(function (n) {
      n.nodeValue = n.nodeValue
        .replace(/2026-12-19 22:00/g, '2026-12-28 22:00')
        .replace(/12-19 22:00/g, OPEN_UNTIL)
        .replace(/2026-12-20 15:00（周日）/g, '待定')
        .replace(/2026-12-20 15:00/g, '待定')
        .replace(/12-20 15:00/g, '待定');
    });
  }

  function run() {
    fixFacts();
    fixText();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 700);
  setTimeout(run, 2000);
  setTimeout(run, 4000);

  var mo = new MutationObserver(function () { run(); });
  window.addEventListener('load', function () {
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  });
})();
