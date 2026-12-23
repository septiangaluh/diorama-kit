#!/bin/bash
# mux.sh video.mp4 mix.wav keluar.mp4 fps : loudnorm dua tahap -14 LUFS, TP -1.5, limiter, H.264 CRF 18 (ffmpeg 6.1)
set -e; V=$1; A=$2; O=$3; F=${4:-60}
J=$(ffmpeg -hide_banner -nostats -i "$A" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,alimiter=limit=0.8:level=false"
ffmpeg -y -v error -i "$V" -i "$A" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r $F -af "$AF" -c:a aac -b:a 192k -movflags +faststart -shortest "$O"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate,duration -of csv=p=0 "$O"
