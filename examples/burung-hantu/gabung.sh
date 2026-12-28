#!/bin/bash
# gabung.sh <video.mp4> <mix.wav> <keluar.mp4> <fps> <crf>  : loudnorm dua tahap -14 LUFS, TP -1.5, lalu H.264 yuv420p
set -e; V=$1 M=$2 O=$3 F=$4 C=$5; T=$(mktemp -d)
J=$(ffmpeg -hide_banner -i "$M" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i "$M" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,alimiter=limit=0.84:level=false" "$T/a.wav"
ffmpeg -v error -y -i "$V" -i "$T/a.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -crf $C -pix_fmt yuv420p -r $F -c:a aac -b:a 192k -movflags +faststart "$O"; rm -r "$T"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration -of csv=p=0 "$O"
