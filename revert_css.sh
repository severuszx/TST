#!/usr/bin/env bash
set -euo pipefail
echo "branch: $(git rev-parse --abbrev-ref HEAD)"
sha=$(git log -1 --format=%H -- index.html)
echo "last index.html commit: $sha"
git log -1 --format='%h %s' "$sha"
parent=$(git rev-parse "$sha^")
echo "parent: $parent"
git checkout "$parent" -- index.html
rm -f tst-ui.*.css || true
echo "reverted, size: $(wc -c < index.html)"
