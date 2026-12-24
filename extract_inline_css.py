#!/usr/bin/env python3
# 把首页里 28 个内联 <style>（约 237KB）合并成一份带哈希的外部样式文件，
# 样式顺序不变，仅 aiClientGuard 这一块保留内联（首屏防闪烁）。
import hashlib
import pathlib
import re

SRC = pathlib.Path('index.html')
KEEP_IDS = {'aiClientGuard'}

s = SRC.read_text(encoding='utf-8')
pattern = re.compile(r'<style([^>]*)>(.*?)</style>', re.S)

parts = []
first_at = None
for m in pattern.finditer(s):
    attrs = m.group(1) or ''
    sid = re.search(r'id="([^"]+)"', attrs)
    if sid and sid.group(1) in KEEP_IDS:
        continue
    if first_at is None:
        first_at = m.start()
    parts.append(m.group(2))

if not parts:
    print('已经处理过，无需重复执行')
    raise SystemExit(0)

css = '\n'.join(parts)
digest = hashlib.sha1(css.encode('utf-8')).hexdigest()[:8]
name = 'tst-ui.%s.css' % digest
pathlib.Path(name).write_text(css, encoding='utf-8')

out = []
last = 0
for m in pattern.finditer(s):
    attrs = m.group(1) or ''
    sid = re.search(r'id="([^"]+)"', attrs)
    if sid and sid.group(1) in KEEP_IDS:
        continue
    if m.start() == first_at:
        out.append(s[last:m.start()])
        out.append('<link rel="stylesheet" href="/%s">' % name)
    else:
        out.append(s[last:m.start()])
    last = m.end()
out.append(s[last:])
result = ''.join(out)

SRC.write_text(result, encoding='utf-8')
print('样式外链：/%s（%d 字节），首页 %d → %d 字节' % (name, len(css), len(s), len(result)))
