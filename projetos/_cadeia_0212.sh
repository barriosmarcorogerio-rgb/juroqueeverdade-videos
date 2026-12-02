#!/usr/bin/env bash
# Cadeia de 02/12: termina o tubarão, renderiza e termina o dedo enrugado. Log em projetos/_cadeia_0212.log
cd /home/user/juroqueeverdade-videos/projetos
V=/home/user/juroqueeverdade-videos/videos
fin() { # dir slug titulo total thumbframe thumbtext
  cd "$1"; n=$(ls frames | wc -l); echo "[$2] quadros $n/$4"
  for r in $(seq 1 3); do [ "$n" -ge "$4" ] && break; RESUME=1 node render.mjs frames "0-$(($4-1))" > r_resume.log 2>&1; n=$(ls frames | wc -l); done
  nice python3 captions.py | tail -1 && FRAMES=frames_cap nice bash finish.sh "$2" > out/fin.log 2>&1
  grep -aoE "freeze_start: [0-9.]+|I: +-?[0-9.]+ LUFS" out/fin.log
  cp "out/$2.mp4" "$V/$3.mp4"
  ffmpeg -v error -y -i "out/$2.mp4" -c:v libx264 -preset slow -b:v 470k -maxrate 560k -bufsize 1100k -vf scale=720:1280 -c:a aac -b:a 96k -movflags +faststart "$V/$3-yt.mp4"
  python3 thumb.py frames/f$(printf %04d $5).jpg "$6" "$V/$3-thumb.jpg"
  ls -la $V/$3*; cd ..; }
while pgrep -f "render.mjs frames" >/dev/null; do sleep 30; done
fin 2026-12-02-tubarao-groenlandia tubarao 2026-12-02-tubarao-groenlandia 1905 10 "400 ANOS?!"
cd 2026-12-02-dedo-enrugado
for r in 0-448 449-897 898-1346 1347-1794; do RESUME=1 nohup node render.mjs frames $r > r_$r.log 2>&1 & done
sleep 60; while pgrep -f "render.mjs frames" >/dev/null; do sleep 30; done
cd ..
fin 2026-12-02-dedo-enrugado dedo 2026-12-02-dedo-enrugado 1795 22 "NÃO É A ÁGUA!"
echo CADEIA_OK
