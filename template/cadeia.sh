#!/bin/bash
# render em 4 blocos + legendas + MP4 + versão YT (<5 MB) + versão IG (se o MP4 passar de 25 MB) + thumb.
# uso (rodar destacado com nohup): template/cadeia.sh <pasta em projetos/> <nome> <total de quadros> <quadro da thumb> "<TEXTO DA THUMB>"
set -u; R=/home/user/juroqueeverdade-videos; D=$R/projetos/$1; V=$R/videos; cd $D; mkdir -p out
T=$3; q=$(( (T + 3) / 4 ))
for i in 0 1 2 3; do a=$((i*q)); b=$(( (i+1)*q - 1 )); [ $b -ge $T ] && b=$((T-1)); RESUME=1 nice node render.mjs frames "$a-$b" > r_$i.log 2>&1 & done; wait
RESUME=1 nice node render.mjs frames "0-$((T-1))" > r_fix.log 2>&1
echo "[$1] quadros $(ls frames | wc -l)/$T"
nice python3 captions.py | tail -1 && FRAMES=frames_cap nice bash finish.sh "$2" > out/fin.log 2>&1
cp out/$2.mp4 $V/$1.mp4
ffmpeg -v error -y -i out/$2.mp4 -c:v libx264 -preset slow -b:v 470k -maxrate 560k -bufsize 1100k -vf scale=720:1280 -c:a aac -b:a 96k -movflags +faststart $V/$1-yt.mp4
[ $(stat -c %s $V/$1.mp4) -gt 25000000 ] && ffmpeg -v error -y -i $V/$1.mp4 -c:v libx264 -preset slow -b:v 2200k -maxrate 2600k -bufsize 5000k -c:a aac -b:a 128k -movflags +faststart $V/$1-ig.mp4
python3 thumb.py frames/f$(printf %04d $4).jpg "$5" $V/$1-thumb.jpg
ls -la $V/$1*; echo "FIM $1"
