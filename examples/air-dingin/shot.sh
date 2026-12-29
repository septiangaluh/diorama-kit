#!/bin/sh
# shot.sh <ukuran> t...  : still paralel (2 proses) tanpa sinkron ulang engine
P=$(cd "$(dirname "$0")"; pwd); sz=$1; shift; a=""; b=""; i=0; for t in "$@"; do if [ $((i%2)) = 0 ]; then a="$a $t"; else b="$b $t"; fi; i=$((i+1)); done
cd ~/lemo-opuscar; for l in "$a" "$b"; do [ -n "$l" ] && node core/render/still.mjs $P $l --q "hud=1&cek=${CEK:-}" --size $sz 2>&1 | grep -iE "error|penghalang" & done; wait
