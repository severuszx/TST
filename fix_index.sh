#!/usr/bin/env bash
set -euo pipefail
# 恢复正确的首页（反馈链接修正版），清掉上一轮误生成的外链资源，再执行样式外链化
GOOD=5386e7c43a6d66da8808e7c9fa235c918f035674
git checkout "$GOOD" -- index.html
rm -f tst-ui.*.css tst-inline.*.js || true
echo "restored: $(wc -c < index.html) bytes"
python3 slim_index.py
echo "slim: $(wc -c < index.html) bytes"
ls -l tst-ui.*.css || true
echo "annshare=$(grep -c 'data-annshare' index.html || true)"
echo "postcreate=$(grep -c "fetch(POST_API+'/create'" index.html || true)"
