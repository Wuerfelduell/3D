#!/bin/bash
# shot.sh id query width height -> work/shot_<id>.png, saved by the page itself once rendering is done
cd "$(dirname "$0")"; E=${BROWSER:-"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"}; T=$(mktemp -d); P=$(cygpath -w "$T" 2>/dev/null || echo "$T"); F=work/shot_$1.png; rm -f $F
"$E" --headless=new --user-data-dir="$P" --no-first-run --window-size=$3,$4 $BROWSER_FLAGS --screenshot="$P/x.png" "http://127.0.0.1:8419/src/view.html?id=$1&$2" >/dev/null 2>&1
for i in $(seq 110); do [ -s $F ] && break; sleep .5; done; [ -s $F ] && echo "ok $F" || echo "MISSING $F"
