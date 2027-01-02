#!/bin/bash
# bash cut.sh [配乐文件] —— 合成成片：镜头 0.3 秒叠化，字幕淡入淡出，片尾画面与音乐一起淡出
cd "$(dirname "$0")"; O=${OUT:-out}; X=0.3; W=${W:-1920}; H=$((W*3/4)); I=(); F=""; n=0; T=0; P=""
while read id d; do I+=(-framerate 30 -i "$O/$id/%04d.jpg" -loop 1 -framerate 30 -t $d -i "$O/cap/$id.png"); a=$((2*n)); b=$((a+1)); q=$(echo "$d-0.35"|bc)
 F+="[$b]format=rgba,scale=$W:$H,fade=in:st=0.25:d=0.3:alpha=1,fade=out:st=$q:d=0.3:alpha=1[c$n];[$a]scale=$W:$H,setsar=1,format=yuv444p[s$n];[s$n][c$n]overlay=format=auto:shortest=1,fps=30,settb=1/30,format=yuv444p[v$n];"
 if [ $n = 0 ]; then P="[v0]"; T=$d; else o=$(echo "$T-$X"|bc); F+="$P[v$n]xfade=transition=fade:duration=$X:offset=$o[x$n];"; P="[x$n]"; T=$(echo "$T+$d-$X"|bc); fi; n=$((n+1)); done < <(node -e "for(const s of require('./shots.cjs'))console.log(s.id,s.dur)")
E1=$(echo "$T-0.6"|bc); E2=$(echo "$T-1.6"|bc); F+="${P}fade=out:st=$E1:d=0.6,format=yuv420p[v]"; A=()
[ -n "$1" ] && { I+=(-i "$1"); F+=";[$((2*n))]atrim=${SS:-0}:$(echo "${SS:-0}+$T"|bc),asetpts=N/SR/TB,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,afade=in:d=0.05,afade=out:st=$E2:d=1.6[a]"; A=(-map "[a]" -c:a aac -b:a 192k); }
ffmpeg -v error -y "${I[@]}" -filter_complex "$F" -map "[v]" "${A[@]}" -c:v libx264 -preset ${PRE:-slow} -crf ${CRF:-17} -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -t $T "${DST:-$O/film.mp4}"; echo "时长 $T"
