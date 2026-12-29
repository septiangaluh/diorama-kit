#!/bin/sh
# sheet.sh out.jpg cols tinggi t1 t2 ... : gabungkan stills jadi satu lembar
o=$1; c=$2; h=$3; shift 3; n=$#; a=""; for t in "$@"; do a="$a -i stills/t_$t.jpg"; done
f=""; i=0; for t in "$@"; do f="$f[$i:v]scale=-2:$h,setsar=1[v$i];"; i=$((i+1)); done; i=0; for t in "$@"; do f="$f[v$i]"; i=$((i+1)); done
l=$(awk -v n=$n -v c=$c 'BEGIN{for(i=0;i<n;i++){x="0";for(j=0;j<i%c;j++)x=(j?x"+":"")"w0";y="0";for(j=0;j<int(i/c);j++)y=(j?y"+":"")"h0";printf "%s%s_%s",(i?"|":""),x,y}}')
ffmpeg -y -loglevel error $a -filter_complex "${f}xstack=inputs=$n:layout=$l" -frames:v 1 $o
