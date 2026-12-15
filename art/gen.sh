#!/bin/zsh
# 1枚生成。gen.sh <名前> <サイズ>
k=$1; s=${2:-1024x1536}; P="$(cd "$(dirname "$0")" && pwd)"; cd "$P/../../_art_raw/uranai-night"
[[ -s raw/$k.png ]] && { echo "$k skip"; exit 0; }
python3 ~/.claude/skills/3d-homepage/scripts/codex_imagegen.py raw/$k.png "$P/prompts/$k.md" --quality high --size $s > logs/$k.log 2>&1; echo "$k done $?"
