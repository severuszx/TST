const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>设备检测 - The Slow Tide</title>
<meta name="description" content="读取当前浏览器的处理器、内存、存储、显卡、屏幕与网络参数。">
<link rel="stylesheet" href="/device-live.css?v=20270101b">
</head>
<body>
<div class="top"><div class="top-in">
<a class="back" href="/">返回官网</a>
<div class="top-t">设备检测</div>
</div></div>
<div class="wrap">
<div class="head">
<div><h1>设备检测</h1><div class="sub" id="sub">读取中</div></div>
<div class="acts"><button class="btn pri" type="button" id="copyAll">复制检测结果</button><button class="btn" type="button" id="again">重新检测</button></div>
</div>
<div class="grid">
<div class="card wide" id="card-overview"><h2>设备与系统</h2><div class="skel" data-skel="3"></div></div>
<div class="card" id="card-cpu"><h2>处理器</h2><div class="skel" data-skel="4"></div></div>
<div class="card" id="card-mem"><h2>内存</h2><div class="skel" data-skel="4"></div></div>
<div class="card" id="card-storage"><h2>存储</h2><div class="skel" data-skel="4"></div></div>
<div class="card" id="card-gpu"><h2>显卡</h2><div class="skel" data-skel="5"></div></div>
<div class="card wide" id="card-screen"><h2>屏幕</h2><div class="skel" data-skel="4"></div></div>
<div class="card" id="card-net"><h2>网络与电池</h2><div class="skel" data-skel="6"></div></div>
<div class="card" id="card-feat"><h2>浏览器能力</h2><div class="skel" data-skel="4"></div></div>
</div>
<div class="msg" id="msg"></div>
<div class="foot">数据只在本机浏览器内读取，刷新后重新采集。浏览器安全策略限制的项会标注“浏览器未提供”。</div>
</div>
<div class="toast" id="toast"></div>
<script src="/device-live.js?v=20270101b"></script>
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
