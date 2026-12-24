#!/usr/bin/env bash
set -e
# 找到样式外链那次提交，把 index.html 恢复到它之前的版本，并删除生成的样式文件
SHA=$(git log --format='%H %s' -- index.html | grep -m1 'perf: 首页内联样式合并为外链样式表' | awk '{print $1}')
echo "extraction commit: $SHA"
if [ -n "$SHA" ]; then
  git checkout "$SHA^" -- index.html
fi
rm -f tst-ui.*.css
echo 'reverted'
