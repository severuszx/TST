const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>设备检测 - The Slow Tide</title>
<meta name="description" content="读取当前设备的处理器、内存、存储、显卡、屏幕与网络参数。">
<meta name="theme-color" content="#f3f5f8">
<link rel="icon" href="/logo.jpg" type="image/jpeg">
<link rel="stylesheet" href="/tst-ui.9845cd04.css">
<link rel="stylesheet" href="/tst-ui-deai.css?v=20270101b">
<link rel="stylesheet" href="/device-live.css?v=20270101c">
<script>(function(){try{var v=localStorage.getItem('tst-theme');var m=(v==='dark')?'dark':'light';document.documentElement.setAttribute('data-theme',m);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();</script>
</head>
<body>
<header class="site-header">
<div class="container header-inner">
<div class="logo" id="brandLogo"><img src="/logo.jpg" alt="The Slow Tide" class="logo-img"> The Slow Tide</div>
<nav class="main-nav" aria-label="主导航">
<a class="nav-link" href="/">首页</a>
<a class="nav-link" href="/?p=notice">公告</a>
<a class="nav-link" href="/?p=feed">动态</a>
<a class="nav-link" href="/?p=chat">聊天室</a>
<a class="nav-link" href="/?p=rule">玩家公约</a>
<a class="nav-link" href="/wiki">服务器 Wiki</a>
<a class="nav-link active" href="/device">设备检测</a>
<a class="nav-link" href="/works">AI 作品</a>
</nav>
<div class="header-right">
<a class="feedback-btn" href="/profile">我的</a>
<a class="feedback-btn" href="/?p=feedback">反馈</a>
<button class="theme-toggle" id="themeToggle" type="button" title="切换浅色/深色" aria-label="切换主题"><span class="tt-ic tt-sun">☀</span><span class="tt-ic tt-moon">☾</span><span class="tt-thumb" id="themeThumb"></span></button>
</div>
</div>
</header>

<main class="section dv-sec">
<div class="container">
<div class="section-title">设备检测</div>
<div class="dv-top">
<div><div class="dv-sub" id="sub">读取中</div></div>
<div class="dv-acts"><a class="btn" href="/">返回官网</a><button class="btn btn-primary" type="button" id="copyAll">复制检测结果</button><button class="btn" type="button" id="again">重新检测</button></div>
</div>
<div class="card-grid dv-grid">
<div class="card dv-w" id="card-overview"><h3>设备与系统</h3><div class="dv-skel" data-skel="3"></div></div>
<div class="card" id="card-cpu"><h3>处理器</h3><div class="dv-skel" data-skel="4"></div></div>
<div class="card" id="card-mem"><h3>内存</h3><div class="dv-skel" data-skel="4"></div></div>
<div class="card" id="card-storage"><h3>存储</h3><div class="dv-skel" data-skel="4"></div></div>
<div class="card" id="card-gpu"><h3>显卡</h3><div class="dv-skel" data-skel="5"></div></div>
<div class="card dv-w" id="card-screen"><h3>屏幕</h3><div class="dv-skel" data-skel="4"></div></div>
<div class="card" id="card-net"><h3>网络与电池</h3><div class="dv-skel" data-skel="6"></div></div>
<div class="card" id="card-feat"><h3>浏览器能力</h3><div class="dv-skel" data-skel="4"></div></div>
</div>
<div class="dv-msg" id="msg"></div>
<div class="dv-foot">数据只在本机浏览器内读取，刷新后重新采集。浏览器安全策略限制的项标注“浏览器未提供”。</div>
</div>
</main>

<footer class="site-footer">
<div class="container">
<div class="footer-grid">
<div class="footer-col">
<h4>The Slow Tide</h4>
<p>网易基岩 TST 山头 · 社区向 Minecraft 生存服务器。友善交流，共建世界。</p>
</div>
<div class="footer-col">
<h4>快捷导航</h4>
<ul class="footer-links">
<li><a href="/">首页</a></li>
<li><a href="/?p=notice">公告</a></li>
<li><a href="/?p=feed">动态</a></li>
<li><a href="/?p=event">赛事活动</a></li>
<li><a href="/?p=cdkey">兑换码</a></li>
<li><a href="/?p=sponsor">服务器赞助</a></li>
<li><a href="/?p=rule">玩家公约</a></li>
<li><a href="/?p=market">潮汐交易所</a></li>
<li><a href="/?p=treehole">匿名树洞</a></li>
<li><a href="/?p=appeal">封禁申诉</a></li>
<li><a href="/?p=report">月度报告</a></li>
<li><a href="/device">设备检测</a></li>
<li><a href="/works">AI 作品</a></li>
</ul>
</div>
<div class="footer-col">
<h4>联系我们</h4>
<ul class="footer-links">
<li>QQ交流群：833470853</li>
<li>服务器：mc.163.com/open/mc_realms/?realms=270239C36AD</li>
<li><a href="/?p=feedback">问题反馈</a></li>
<li><a href="https://github.com/severuszx/TST" target="_blank" rel="noopener">开源仓库</a></li>
</ul>
</div>
</div>
<div class="footer-bottom" id="footerBottom">© 2026 The Slow Tide · <a href="/rss.xml" style="color:var(--text-secondary);text-decoration:none;">RSS 订阅</a></div>
</div>
</footer>
<div class="dv-toast" id="dvToast"></div>
<script src="/device-live.js?v=20270101c"></script>
</body>
</html>`;

export async function onRequest() {
  return new Response(HTML, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
    }
  });
}
