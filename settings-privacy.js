/* 设置页「隐私政策」分卡：列出数据范围要点并提供全文入口 */
(function () {
  'use strict';
  var sec = document.getElementById('settings');
  if (!sec || document.getElementById('stPrivacyCard')) return;
  var cont = sec.querySelector('.container');
  if (!cont) return;

  var card = document.createElement('div');
  card.className = 'card st-card';
  card.id = 'stPrivacyCard';
  card.innerHTML = ''
    + '<h3>隐私政策</h3>'
    + '<p class="st-note">本站处理的数据范围如下，全文见站内隐私政策页。</p>'
    + '<p class="st-kv">账户：邮箱、加密后的密码、验证码，用于登录与身份验证。</p>'
    + '<p class="st-kv">资料：昵称、头像，由本人设置。</p>'
    + '<p class="st-kv">投稿与反馈：游戏 ID、坐标、简介、截图、联系方式，用于审核与展示。</p>'
    + '<p class="st-kv">技术记录：IP 地址、访问时间、设备指纹（仅防刷场景），用于安全审计。</p>'
    + '<p class="st-kv">本机保存：登录凭证、主题、字体与显示偏好，可由「清除本机数据」删除。</p>'
    + '<div class="st-actions"><button class="btn" id="stPrivacyGo" type="button">阅读隐私政策全文</button></div>';

  var anchor = null;
  var cards = cont.querySelectorAll('.card');
  for (var i = 0; i < cards.length; i++) {
    var h = cards[i].querySelector('h3');
    if (h && h.textContent.trim() === '快捷键') { anchor = cards[i]; break; }
  }
  if (anchor) cont.insertBefore(card, anchor); else cont.appendChild(card);

  document.getElementById('stPrivacyGo').addEventListener('click', function () {
    if (typeof window.switchPage === 'function') {
      try { window.switchPage('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; } catch (e) {}
    }
    location.hash = 'privacy';
    location.href = '/index.html#privacy';
  });
})();
