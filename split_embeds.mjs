import fs from 'fs';

const KEYS = ['hogwarts', 'planning', 'tool', 'rank', 'market', 'treehole', 'appeal', 'report'];
const STUB = (k) => '<script type="text/plain" id="embed-' + k + '" data-src="/embed/' + k + '"></script>';

// 载入站点文案替换表，保持抽取后的文案与线上一致
let cj = fs.readFileSync('functions/_copy_fix.js', 'utf8');
cj = cj.replace(/export\s+const\s+COPY_PAIRS/, 'const COPY_PAIRS').replace(/export\s+function\s+fixCopy/, 'function fixCopy');
const fixCopy = new Function(cj + '\nreturn fixCopy;')();

// 载入中间件的投票清理与字符串补丁表，保证抽取后的成品与线上渲染结果一致
const mw = fs.readFileSync('functions/_middleware.js', 'utf8');
function grabArray(name) {
  const m = new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n\\]);').exec(mw);
  if (!m) return [];
  try { return new Function('return ' + m[1])(); } catch (e) { console.log('解析 ' + name + ' 失败：' + e.message); return []; }
}
const VOTE_STRIPS = grabArray('VOTE_STRIPS');
const POST_PAIRS = grabArray('POST_PAIRS');
const POST_FIX_PAIRS = grabArray('POST_FIX_PAIRS');
const BUSY_PAIRS = grabArray('BUSY_PAIRS');

function stripVote(html) {
  for (const s of VOTE_STRIPS) html = html.split(s).join('');
  html = html.replace(/<section id="vote" class="page">[\s\S]*?<\/section>/, '');
  html = html.replace(/<script[^>]*vote-widget\.js[^>]*><\/script>\s*/g, '');
  html = html.replace(/<script[^>]*vote-deadline\.js[^>]*><\/script>\s*/g, '');
  return html;
}

const LOADER_PATCH = `    var _ds=src.getAttribute('data-src');
    if(_ds&&src.getAttribute('data-ready')!=='1'){
      if(src.getAttribute('data-busy')==='1') return;
      src.setAttribute('data-busy','1');
      frame.setAttribute('data-loading','1');
      if(!frame.getAttribute('srcdoc')) frame.setAttribute('srcdoc','<style>html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center;font:14px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",Arial,sans-serif;color:#69766F;background:#F8FAF8}</style><body>正在载入本页内容。</body>');
      fetch(_ds,{credentials:'same-origin'}).then(function(r){
        if(!r.ok) throw new Error('HTTP '+r.status);
        return r.text();
      }).then(function(t){
        src.textContent=t;
        src.setAttribute('data-ready','1');
        src.removeAttribute('data-busy');
        frame.removeAttribute('data-loading');
        loadEmbed(key);
      }).catch(function(e){
        src.removeAttribute('data-busy');
        frame.removeAttribute('data-loading');
        frame.setAttribute('data-load-error','1');
        var rsn=String((e&&e.message)||'网络错误');
        frame.setAttribute('srcdoc','<style>html,body{margin:0;height:100%}body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:14px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",Arial,sans-serif;color:#182522;background:#F8FAF8;text-align:center;padding:0 24px}b{font-size:15px}em{font-style:normal;color:#69766F;font-size:12.5px}button{font:13px/1 inherit;padding:9px 18px;border:0;border-radius:10px;background:#182522;color:#F8FAF8;cursor:pointer}</style><body><b>本页内容未载入</b><em>错误信息：'+rsn+'。检查网络后重新载入；持续失败请在反馈页提交页面名称。</em><button onclick="parent.location.reload()">重新载入</button></body>');
      });
      return;
    }
`;

let html = fs.readFileSync('index.html', 'utf8');
const before = html.length;
const report = [];

fs.mkdirSync('embed', { recursive: true });

for (const k of KEYS) {
  const re = new RegExp('<script type="text/plain" id="embed-' + k + '">([\\s\\S]*?)</script>');
  const m = re.exec(html);
  if (!m) {
    report.push(k + ': 未找到内联内容' + (html.indexOf('id="embed-' + k + '"') >= 0 ? '（已是外置形态）' : ''));
    continue;
  }
  const raw = m[1].split('<\\/script').join('</script');
  const fixed = stripVote(fixCopy(raw));
  fs.writeFileSync('embed/' + k + '.html', fixed, 'utf8');
  html = html.slice(0, m.index) + STUB(k) + html.slice(m.index + m[0].length);
  report.push(k + ': 抽取 ' + raw.length + ' 字符 -> embed/' + k + '.html');
}

// 外置入口统一为无扩展名地址，避免 Pages 对 .html 的 308 跳转
for (const k of KEYS) {
  const oldSrc = 'id="embed-' + k + '" data-src="/embed/' + k + '.html"';
  const newSrc = 'id="embed-' + k + '" data-src="/embed/' + k + '"';
  if (html.indexOf(oldSrc) >= 0) html = html.split(oldSrc).join(newSrc);
}

// 让 loadEmbed 支持按需拉取
const anchor = "    if(frame.getAttribute('data-loaded')==='1') return;\n";
if (html.indexOf("src.getAttribute('data-src')") >= 0) {
  report.push('loadEmbed: 已含按需加载分支，跳过');
} else if (html.indexOf(anchor) >= 0) {
  html = html.replace(anchor, anchor + LOADER_PATCH);
  report.push('loadEmbed: 注入按需加载分支');
} else {
  const alt = html.indexOf("frame.setAttribute('data-loaded','1');");
  report.push('loadEmbed: 未找到锚点（' + (alt >= 0 ? '存在 data-loaded 赋值' : '无匹配') + '），未注入');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html: ' + before + ' -> ' + html.length + ' 字符（减少 ' + (before - html.length) + '）');
report.forEach((r) => console.log(' - ' + r));

const allPairs = [].concat(POST_PAIRS, POST_FIX_PAIRS, BUSY_PAIRS);
for (const k of KEYS) {
  const p = 'embed/' + k + '.html';
  if (!fs.existsSync(p)) continue;
  const t = fs.readFileSync(p, 'utf8');
  for (const pr of allPairs) {
    if (t.indexOf(pr[0]) >= 0) console.log('注意：embed/' + k + '.html 内含中间件补丁锚点「' + pr[0].slice(0, 40) + '」，需同步处理');
  }
}

// 修正中间件补丁顺序：先包加载提示，再替换接口地址，否则 busy 锚点会被提前改掉而失效
const OLD_ORDER = `  for (let q = 0; q < POST_FIX_PAIRS.length; q++) {
    if (html.indexOf(POST_FIX_PAIRS[q][0]) >= 0) html = html.split(POST_FIX_PAIRS[q][0]).join(POST_FIX_PAIRS[q][1]);
  }
  for (let k = 0; k < BUSY_PAIRS.length; k++) {
    if (html.indexOf(BUSY_PAIRS[k][0]) >= 0) html = html.split(BUSY_PAIRS[k][0]).join(BUSY_PAIRS[k][1]);
  }`;
const NEW_ORDER = `  for (let k = 0; k < BUSY_PAIRS.length; k++) {
    if (html.indexOf(BUSY_PAIRS[k][0]) >= 0) html = html.split(BUSY_PAIRS[k][0]).join(BUSY_PAIRS[k][1]);
  }
  for (let q = 0; q < POST_FIX_PAIRS.length; q++) {
    if (html.indexOf(POST_FIX_PAIRS[q][0]) >= 0) html = html.split(POST_FIX_PAIRS[q][0]).join(POST_FIX_PAIRS[q][1]);
  }`;
if (mw.indexOf(OLD_ORDER) >= 0) {
  fs.writeFileSync('functions/_middleware.js', mw.replace(OLD_ORDER, NEW_ORDER), 'utf8');
  console.log(' - 中间件: 已调整加载提示与接口替换顺序');
} else {
  console.log(' - 中间件: 顺序已符合预期，跳过');
}
