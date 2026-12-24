#!/usr/bin/env bash
set -euo pipefail
# 恢复到反馈链接修正后的正确首页，清掉之前误生成的外链文件，再执行瘦身
GOOD=5386e7c43a6d66da8808e7c9fa235c918f035674
git checkout "$GOOD" -- index.html
rm -f tst-ui.*.css tst-inline.*.js || true
echo "restored size: $(wc -c < index.html)"
python3 slim_index.py
echo "slim size: $(wc -c < index.html)"
ls -l tst-ui.*.css tst-inline.*.js || true
