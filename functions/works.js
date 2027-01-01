const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>AI 作品 - The Slow Tide</title>
<meta name="description" content="The Slow Tide 站内 AI 作品展示：实时预览、复制提示词与下载源文件。">
<meta name="theme-color" content="#f3f5f8">
<link rel="icon" href="/logo.jpg" type="image/jpeg">
<link rel="stylesheet" href="/tst-ui.9845cd04.css">
<link rel="stylesheet" href="/tst-ui-deai.css?v=20270101b">
<link rel="stylesheet" href="/works-live.css?v=20270101c">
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
<div class="wk-lead">站内收录的 AI 生成交互作品。每件作品提供实时预览、完整提示词与单文件 HTML 下载。当前收录 1 件。</div>

<article class="card wk-hero">
<div class="wk-kicker">01 · 实时 3D 场景</div>
<h2 class="wk-title">汐岸站<span>THE TIDE TERMINUS</span></h2>
<p class="wk-desc">浸没在浅海中的铁路、日式海边车站与观光列车，延伸至海天交界处。场景包含晴岚、暮色、蓝调、星夜、烟雨五种天气，六组镜头与电影运镜、摄影模式及程序化环境声景，全部代码与资源内嵌在单个 HTML 文件中，可离线运行。</p>
<div class="wk-meta">
<span>生成模型 DeepSeek-V4.1 harness</span>
<span>生成日期 2026-12-14</span>
<span>推理强度 MAX</span>
<span>Three.js r128 · WebGL</span>
<span>单文件 977 KB</span>
</div>
<div class="wk-acts">
<button class="btn btn-primary" type="button" id="togglePreview">加载实时场景</button>
<button class="btn" type="button" id="copyPrompt">复制提示词</button>
<a class="btn" href="https://aka.doubaocdn.com/s/WHGxV5e1Vc" target="_blank" rel="noopener">新窗口打开</a>
<a class="btn" href="https://aka.doubaocdn.com/s/WHGxV5e1Vc" download="汐岸站.html">下载 HTML</a>
</div>
</article>

<section class="card wk-viewer" id="wkViewer">
<div class="wk-bar"><b>实时预览</b><span class="wk-state" id="wkState">未加载</span></div>
<div class="wk-stage" id="wkStage">
<div class="wk-poster" id="wkPoster">
<h3>汐岸站 · THE TIDE TERMINUS</h3>
<p>浏览器需支持 WebGL 与硬件加速。点击加载后在本页运行实时场景，也可新窗口打开获取完整画面。</p>
<button class="btn" type="button" id="loadPreview">加载实时场景</button>
</div>
</div>
</section>

<details class="card wk-prompt">
<summary><span>完整提示词 · 2,576 字符</span><span class="wk-chev"></span></summary>
<pre id="promptText">
# 汐岸站 · THE TIDE TERMINUS

## 一、项目目标与美术风格

你是一名顶尖的游戏环境美术师、3D 建模师、技术美术专家及实时渲染工程师。

请设计并开发一个以海上列车与海边车站为主题的高品质、可交互的实时 3D 场景，最终交付单个完整、可离线运行的 HTML 文件。

**核心风格为高品质日式二次元开放世界游戏美学**，融合动画电影般的色彩、精致的日式建筑、艺术化写实建模、通透的自然环境与电影级光影。

美术关键词：

- Anime Open World Environment
- Japanese Anime Aesthetics
- Anime Stylized Realism
- Cinematic Environmental Art
- Dreamlike Coastal Landscape
- Atmospheric Lighting
- High Fidelity Real-time Rendering

画面应当清新、浪漫、梦幻、通透、精致且富有生命力。强调二次元场景特有的理想化色彩、细腻光影与浪漫氛围，而非单纯的照片级写实、低多边形或欧美卡通风格。

## 二、场景设计与构图

主题：驶向海天尽头的列车。场景用于 The Slow Tide（TST）服务器官网的 AI 作品展示，车站定名「汐岸站」（THE TIDE TERMINUS），线路为「汐岸线」，相邻站为「听潮」与「远帆」。

一条浸没于清澈浅海中的铁路，从被鲜花与海风环绕的精致小站出发，延伸至遥远的海天交界处。优雅的电车缓缓驶过海面，阳光照耀着车窗，樱花随风飘落，远方灯塔静静伫立。

将整个场景设计成一幅可以自由探索的动态二次元风景画。

- **前景：** 透明浅海、水下铁轨、沙纹、礁石、漂浮花瓣与细碎波光。
- **中景：** 复古海上列车、精致的日式车站、繁茂樱花树、站台雨棚、鲜花与架空电线。
- **远景：** 辽阔海洋、灯塔、岛屿、帆船、巨大积云、飞鸟与淡蓝色远山。

注重电影级构图、视觉中心、透视关系、空间留白及远近层次。上述元素仅作为创作参考，可以自由增删、重新设计，以整体美感为最高标准。

## 三、精细建模与环境细节

打造具有二次元游戏美术特色、兼具浪漫气质与精致工业设计的海上列车和车站。

- **列车：** 优美的车身轮廓、圆润曲面、精细倒角、透明车窗、金属装饰、车灯、车门、机械结构及温馨的车厢内部。可采用翡翠绿、象牙白、香槟金等配色，也可自主设计。
- **车站：** 融合日式海岸建筑与复古铁路建筑美学，拥有精致的屋顶、雨棚、桁架、站台、长椅、站牌、时钟及富有生活气息的装饰。
- **铁路：** 精细制作钢轨、枕木、道床、电线杆及接触网，使铁路自然延伸至海天之间。
- **植被：** 自然弯曲的树干、丰富的枝条、层次细腻的樱花花冠、海边野花与自然植被。
- **环境：** 适当加入旅行海报、风铃、花篮、咖啡窗口、旅行箱等具有日式生活感与环境叙事的细节。

所有模型应具有自然比例、丰富轮廓和精细材质，经得起近距离观察。避免基础几何体的生硬拼接与廉价塑料质感。

## 四、海洋、天空与光影渲染

海洋是整个作品的视觉灵魂，也是最高渲染优先级。

通过自定义 Shader 或其他高级渲染技术，实现清澈透明的海水、多层动态波浪、菲涅尔反射、折射、深度渐变、动态水下焦散、阳光高光、岸边泡沫及列车行驶产生的水花和尾迹。

水下铁轨、枕木与沙地应清晰可见。近处海水如宝石般通透，远处逐渐过渡为深邃蔚蓝。

天空采用富有日式动画电影特色的蔚蓝天空、巨大积云、柔和大气散射与自然远景薄雾。

强调二次元环境美术中的理想化光影：

- 明亮通透的环境光与柔和阴影。
- 丰富且协调的色彩层次。
- 细腻的材质反射与表面高光。
- 温暖阳光与清澈冷色海洋的对比。
- 适度的环境光遮蔽、泛光、色调映射及电影级后处理。

整体画面应具有精致、明亮、鲜活的动画电影质感，避免过曝、过度饱和、死黑阴影和粗糙的纯色材质。

## 五、动态世界与环境变化

让整个世界始终具有生命力。

实现自然流畅的列车进站、减速、停车、开关车门及离站动画，并与轨道、车轮、水花及尾迹保持协调。

加入动态海浪、樱花飘落、植物摇曳、云层移动、海鸟飞翔及其他能够提升沉浸感的环境细节。

鼓励设计晴朗午后、浪漫黄昏、蓝调时分、繁星夜晚、朦胧细雨等不同环境氛围，使天空、海水、光照及建筑灯光产生协调变化。

即使用户不进行任何操作，整个场景也应该像一部持续播放的唯美日式动画电影。

## 六、镜头、交互与界面

精心设计具有惊艳视觉效果的默认镜头，并提供自由旋转、缩放、平移、预设镜头切换及自动电影运镜。

可以加入站台漫步、列车跟随、车厢观景、鸟瞰视角、天气切换、摄影模式及环境音效等沉浸式体验。

采用全屏场景与极简精致的游戏摄影模式 UI，结合优雅字体、半透明玻璃、细腻线条及流畅交互动画，尽可能减少对场景的遮挡。

所有功能以实际体验为准，不必为了追求数量而牺牲画面品质。

## 七、技术交付与质量要求

使用 Three.js、WebGL 或其他适合的实时三维渲染技术，充分发挥程序化建模、自定义几何体、GLSL Shader、程序化纹理、实例化渲染、粒子系统及高级光影技术的能力。

最终交付单个完整 HTML 文件，所有必要代码与资源均内嵌，无需 CDN、网络连接、本地服务器或额外安装环境，双击即可运行。

禁止使用静态图片冒充三维场景，禁止粗糙几何体堆砌、单调水面、比例失调、模型穿插、无效交互及未完成代码。

充分发挥艺术创作自由，允许主动调整布局、配色、建筑、自然景观与技术方案。

**艺术完成度优先于功能数量，精细程度优先于元素数量，整体美感优先于机械执行需求。**

如果具备浏览器运行能力，主动检查实际渲染画面并进行迭代精修，不要在完成基础模型后就结束开发。

以高品质日式二次元开放世界游戏宣传画面为视觉标准，以动画电影为审美参考，打造一个令人惊艳、心生向往、值得驻足欣赏的海上幻想世界。

让每一个精心设计的镜头都具有成为高清桌面壁纸的潜力。

直接完成项目并交付最终 HTML 文件。
</pre>
</details>
<button class="btn" type="button" id="copyPrompt2">复制提示词全文</button>

<div class="wk-foot">展示版已替换为站内设定：车站「汐岸站」（THE TIDE TERMINUS）、线路「汐岸线」、相邻站「听潮」与「远帆」。提示词与源文件中的名称保持一致。</div>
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
<script src="/works-live.js?v=20270101c"></script>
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
