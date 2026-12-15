#!/bin/zsh
# 手がかりの作り直し（性別ごと・人の写らない物）。4枚ずつ並列・既にある物は飛ばす
P="$(cd "$(dirname "$0")" && pwd)"; R="$P/../../_art_raw/uranai-night"
gen() { [[ -s $R/clues2/$1.png ]] && return; python3 ~/.claude/skills/3d-homepage/scripts/codex_imagegen.py $R/clues2/$1.png "$P/cluep2/$1.md" --quality high --size 1536x1024 > $R/logs/c2_$1.log 2>&1; echo "$1 $?" }
for f in $P/cluep2/*.md; do n=${f:t:r}; gen $n & ; while (( $(jobs -r | wc -l) >= 4 )); do sleep 2; done; done; wait; echo ALLDONE
