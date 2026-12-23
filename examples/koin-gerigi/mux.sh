#!/bin/bash
# mux.sh video.mp4 mix.wav out.mp4 [fps] : loudnorm dua tahap -14 LUFS, TP -1.5, limiter
set -e; V=$1; A=$2; O=$3; F=${4:-60}; T=$(mktemp -d)
J=$(ffmpeg -hide_banner -i "$A" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$A" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,alimiter=limit=0.84:level=false" $T/a.wav
ffmpeg -v error -y -i "$V" -i $T/a.wav -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r $F -c:a aac -b:a 192k -movflags +faststart -t 41 "$O"
ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; rm -r $T
