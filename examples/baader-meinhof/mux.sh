#!/bin/bash
# mux.sh video out.mp4 : loudnorm dua tahap -14 LUFS TP -1.5 + alimiter, H.264 crf 18
set -e; cd "$(dirname "$0")"; F=${3:-60}
J=$(ffmpeg -hide_banner -i out/audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.81:level=false,aresample=48000"
ffmpeg -y -v error -i "$1" -i out/audio/mix.wav -af "$AF" -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r $F -c:a aac -b:a 192k -movflags +faststart "$2"
ffmpeg -hide_banner -i "$2" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "I:|Peak:"
