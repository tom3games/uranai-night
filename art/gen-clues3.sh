#!/bin/zsh
# 客ごとの手がかり（客の絵を見本に、その人の服のまま描く）。同時 J 本（既定 16。142本同時では接続が時間切れになった 2026-12-15）・既にある物は飛ばす
P="$(cd "$(dirname "$0")" && pwd)"; R="$P/../../_art_raw/uranai-night"; J=${J:-16}
ls $P/cluep3/${1:-}*.md | while read f; do n=${f:t:r}; [[ -s $R/clues3/$n.png ]] || echo $n; done | \
  xargs -P $J -I{} zsh -c 'pid=${1%%_*}; python3 ~/.claude/skills/3d-homepage/scripts/codex_imagegen.py '"$R"'/clues3/$1.png '"$P"'/cluep3/$1.md '"$R"'/ref/$pid.png --quality high --size 1536x1024 > '"$R"'/logs/c3_$1.log 2>&1; echo "$1 $?"' _ {}
echo ALLDONE
