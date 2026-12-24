#!/usr/bin/env python3
# 首页瘦身：把内联样式合并成一个外链样式表（带内容哈希）。
# 处理前先屏蔽所有 <script>…</script>（含 type="text/plain" 嵌入文档），
# 保证嵌入文档内部的 <style> 与脚本一字不动。
# 注意：不抽取内联脚本。functions/_middleware.js 依赖在首页 HTML 内做字符串替换，
# 脚本一旦外链，发帖、删帖、公告分享、加载提示等补丁会静默失效。
import hashlib
import pathlib
import re

SRC = pathlib.Path('index.html')
KEEP_STYLE_IDS = {'aiClientGuard'}

s = SRC.read_text(encoding='utf-8')
script_re = re.compile(r'<script\b([^>]*)>(.*?)</script>', re.S | re.I)

scripts = []


def mask(m):
    scripts.append(m.group(0))
    return '\x00SCRIPT%d\x00' % (len(scripts) - 1)


masked = script_re.sub(mask, s)
style_re = re.compile(r'<style([^>]*)>(.*?)</style>', re.S | re.I)
parts = []
first_at = None
for m in style_re.finditer(masked):
    sid = re.search(r'id="([^"]+)"', m.group(1) or '')
    if sid and sid.group(1) in KEEP_STYLE_IDS:
        continue
    if first_at is None:
        first_at = m.start()
    parts.append(m.group(2))

if not parts:
    print('没有可抽取的样式，跳过')
    raise SystemExit(0)

css = '\n'.join(parts)
css_name = 'tst-ui.%s.css' % hashlib.sha1(css.encode('utf-8')).hexdigest()[:8]
pathlib.Path(css_name).write_text(css, encoding='utf-8')

out = []
last = 0
for m in style_re.finditer(masked):
    sid = re.search(r'id="([^"]+)"', m.group(1) or '')
    if sid and sid.group(1) in KEEP_STYLE_IDS:
        continue
    out.append(masked[last:m.start()])
    if m.start() == first_at:
        out.append('<link rel="stylesheet" href="/%s">' % css_name)
    last = m.end()
out.append(masked[last:])
result = ''.join(out)
result = re.sub(r'\x00SCRIPT(\d+)\x00', lambda m: scripts[int(m.group(1))], result)

SRC.write_text(result, encoding='utf-8')
print('样式外链 /%s（%d 字节）' % (css_name, len(css)))
print('首页 %d → %d 字符' % (len(s), len(result)))
