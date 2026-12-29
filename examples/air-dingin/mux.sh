#!/bin/sh
# mux.sh video.mp4 keluar.mp4 fps : loudnorm dua tahap ke -14 LUFS, TP -1.5, lalu gabung H.264 CRF 18
set -e; cd "$(dirname "$0")"; M=out/audio/mix.wav
J=$(ffmpeg -hide_banner -nostats -i $M -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -y -loglevel error -i $M -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.84:level=false,aresample=48000" out/audio/master.wav
ffmpeg -y -loglevel error -i "$1" -i out/audio/master.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -r $3 -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
ffmpeg -hide_banner -nostats -i "$2" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,duration -of csv=p=0 "$2"
