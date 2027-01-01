import { WORKS } from './_works_data.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderNav(w, i) {
  return `<button class="wk-nav-item${i === 0 ? ' on' : ''}" type="button" role="tab" data-target="${esc(w.id)}" aria-selected="${i === 0 ? 'true' : 'false'}">
<span class="wk-nav-idx">${esc(w.index)}</span>
<span class="wk-nav-main">
<b>${esc(w.title)}</b>
<em>${esc(w.en)}</em>
<small>${esc(w.model)} · ${esc(w.date)}</small>
<small>${esc(w.tokens)} · ${esc(w.size)}</small>
</span>
</button>`;
}

function renderPanel(w, i) {
  const n = w.prompt.length.toLocaleString('en-US');
  return `<article class="wk-panel" data-panel="${esc(w.id)}" data-preview="${esc(w.preview)}"${i === 0 ? '' : ' hidden'}>
<article class="card wk-hero">
<div class="wk-kicker">${esc(w.index)} · ${esc(w.kind)}</div>
<h2 class="wk-title">${esc(w.title)}<span>${esc(w.en)}</span></h2>
<p class="wk-desc">${esc(w.summary)}</p>
<dl class="wk-specs">
<div><dt>生成模型</dt><dd>${esc(w.model)}</dd></div>
<div><dt>生成日期</dt><dd>${esc(w.date)}</dd></div>
<div><dt>推理强度</dt><dd>${esc(w.effort)}</dd></div>
<div><dt>Token 消耗</dt><dd>${esc(w.tokens)}</dd></div>
<div><dt>运行环境</dt><dd>${esc(w.runtime)}</dd></div>
<div><dt>文件大小</dt><dd>${esc(w.size)}</dd></div>
</dl>
<div class="wk-acts">
<button class="btn btn-primary" type="button" data-act="preview">加载实时场景</button>
<button class="btn" type="button" data-act="copy">复制提示词</button>
<a class="btn" href="${esc(w.source)}">下载 HTML 源码</a>
</div>
</article>

<section class="card wk-viewer">
<div class="wk-bar"><b>实时预览</b><span class="wk-bar-right"><a class="wk-open" href="${esc(w.preview)}" target="_blank" rel="noopener">新窗口打开</a><span class="wk-state">未加载</span></span></div>
<div class="wk-stage">
<div class="wk-poster">
<h3>${esc(w.title)} · ${esc(w.en)}</h3>
<p>浏览器需支持 WebGL 与硬件加速。场景载入后可拖拽旋转、滚轮缩放、右键平移，按空格开关电影运镜。</p>
<button class="btn btn-primary" type="button" data-act="load">加载实时场景</button>
</div>
</div>
</section>

<details class="card wk-prompt">
<summary><span>完整提示词 · ${n} 字符</span><span class="wk-chev"></span></summary>
<pre>
${esc(w.prompt)}
</pre>
</details>
<div class="wk-foot">${esc(w.note)}</div>
</article>`;
}

const NAV = WORKS.map(renderNav).join('\n');
const PANELS = WORKS.map(renderPanel).join('\n\n');

const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>AI 作品 - The Slow Tide</title>
<meta name="description" content="The Slow Tide 站内 AI 作品展示：实时预览、复制提示词与下载单文件 HTML 源码。">
<meta name="theme-color" content="#f3f5f8">
<link rel="icon" href="/logo.jpg" type="image/jpeg">
<link rel="stylesheet" href="/tst-ui.9845cd04.css">
<link rel="stylesheet" href="/tst-ui-deai.css?v=20270101b">
<link rel="stylesheet" href="/works-live.css?v=20270101h">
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
<a class="nav-link" href="/device">设备检测</a>
<a class="nav-link active" href="/works">AI 作品</a>
</nav>
<div class="header-right">
<a class="feedback-btn" href="/profile">我的</a>
<a class="feedback-btn" href="/?p=feedback">反馈</a>
<button class="theme-toggle" id="themeToggle" type="button" title="切换浅色/深色" aria-label="切换主题"><span class="tt-ic tt-sun">☀</span><span class="tt-ic tt-moon">☾</span><span class="tt-thumb" id="themeThumb"></span></button>
</div>
</div>
</header>

<main class="section wk-sec">
<div class="container">
<div class="section-title">AI 作品</div>
<div class="wk-lead">站内 AI 生成的可交互作品，共 ${WORKS.length} 件。</div>

<div class="wk-layout">
<aside class="wk-side card">
<div class="wk-side-head"><b>作品目录</b><span>${WORKS.length} 件</span></div>
<div class="wk-list" role="tablist" aria-label="作品目录">
${NAV}
</div>
</aside>
<div class="wk-detail" id="wkDetail">
${PANELS}
</div>
</div>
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
<div class="wk-toast" id="wkToast"></div>
<script src="/works-live.js?v=20270101h"></script>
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
