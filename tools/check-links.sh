#!/usr/bin/env bash
# 檢查外部連結 HTTP 狀態。用法：tools/check-links.sh file1.html ...（或從 stdin 讀 URL 清單：tools/check-links.sh -）
# YouTube 會被部分網路環境擋下，此處只列出、不檢查（影片 ID 於撰寫時以搜尋結果確認）。
set -u
if [ "${1:-}" = "-" ]; then urls=$(cat); else urls=$(grep -ohE 'href="https?://[^"]+"' "$@" | sed 's/^href="//; s/"$//' | sed 's/&amp;/\&/g' | sort -u); fi
bad=0
while read -r u; do
  [ -z "$u" ] && continue
  case "$u" in *youtube.com*|*youtu.be*) echo "skip $u"; continue;; esac
  code=$(curl -s -o /dev/null -L --max-time 20 -A 'Mozilla/5.0 (X11; Linux x86_64)' -w '%{http_code}' "$u")
  case "$code" in 2*|3*) echo "ok   $code $u";; 403|429) echo "warn $code $u";; *) echo "BAD  $code $u"; bad=1;; esac
done <<< "$urls"
exit $bad
