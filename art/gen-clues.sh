#!/bin/zsh
# 手がかりのシートを4枚ずつ並列で生成（既にある物は飛ばす）
P="$(cd "$(dirname "$0")" && pwd)"; R="$P/../../_art_raw/uranai-night"
gen() { [[ -s $R/clues/$1.png ]] && return; python3 ~/.claude/skills/3d-homepage/scripts/codex_imagegen.py $R/clues/$1.png "$P/cluep/$1.md" --quality high --size 1536x1024 > $R/logs/$1.log 2>&1; echo "$1 $?" }
for f in $P/cluep/*.md; do n=${f:t:r}; gen $n & ; while (( $(jobs -r | wc -l) >= 4 )); do sleep 2; done; done; wait; echo ALLDONE
