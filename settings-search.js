/* 设置页「站内搜索」分卡：联想开关、最近搜索、候选条数。写入本机存储，搜索页读取后立即生效。 */
(function () {
  'use strict';
  var sec = document.getElementById('settings');
  if (!sec || document.getElementById('stSearchCard')) return;
  var cont = sec.querySelector('.container');
  if (!cont) return;

  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var card = document.createElement('div');
  card.className = 'card st-card';
  card.id = 'stSearchCard';
  card.innerHTML = ''
    + '<h3>站内搜索</h3>'
    + '<p class="st-note">以下设置作用于站内搜索页，保存后下次输入即时生效。</p>'
    + '<div class="st-row"><span class="k">实时联想</span>'
    + '  <span class="st-seg" id="stSugSeg"><button type="button" data-v="on">开启</button><button type="button" data-v="off">关闭</button></span>'
    + '</div>'
    + '<div class="st-row"><span class="k">最近搜索</span>'
    + '  <span class="st-seg" id="stRecentSeg"><button type="button" data-v="on">保留</button><button type="button" data-v="off">不保留</button></span>'
    + '</div>'
    + '<div class="st-row"><span class="k">候选条数</span>'
    + '  <span class="st-seg" id="stNSeg"><button type="button" data-v="6">6 条</button><button type="button" data-v="8">8 条</button><button type="button" data-v="12">12 条</button></span>'
    + '</div>';

  var anchor = null;
  var cards = cont.querySelectorAll('.card');
  for (var i = 0; i < cards.length; i++) {
    var h = cards[i].querySelector('h3');
    if (h && h.textContent.trim() === '界面字体') { anchor = cards[i]; break; }
  }
  if (anchor) cont.insertBefore(card, anchor); else cont.appendChild(card);

  function seg(el, key, def) {
    if (!el) return;
    var bs = el.querySelectorAll('button');
    function paint() {
      var v = String(get(key, def));
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-v') === v);
    }
    for (var i = 0; i < bs.length; i++) {
      (function (b) {
        b.addEventListener('click', function () {
          set(key, b.getAttribute('data-v'));
          paint();
          var line = document.getElementById('stDataList');
          if (line) {
            var n = 0;
            try { for (var i = 0; i < localStorage.length; i++) if (/^tst[-_]/i.test(localStorage.key(i))) n++; } catch (e) {}
            line.textContent = '已保存 ' + n + ' 项。';
          }
        });
      })(bs[i]);
    }
    paint();
  }

  seg(document.getElementById('stSugSeg'), 'tst-suggest', 'on');
  seg(document.getElementById('stRecentSeg'), 'tst-recent', 'on');
  seg(document.getElementById('stNSeg'), 'tst-suggest-n', '8');
})();
