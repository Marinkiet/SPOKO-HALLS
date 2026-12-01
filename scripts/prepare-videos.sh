#!/usr/bin/env bash
# Turns the big source clips in img/ into small, silent, web-ready wall videos plus posters.
# Output: public/videos/NN.mp4 and public/artworks/vNN.jpg. Run from the project root.
set -euo pipefail
mkdir -p public/videos public/artworks
i=0
for f in 15913238_3840_2160_30fps 16378787_2160_3840_24fps 19146562-hd_1080_1920_24fps \
         3139876-hd_1080_1920_30fps 7189103-uhd_2160_4096_25fps 9709009-uhd_2160_3840_24fps; do
  i=$((i + 1))
  n=$(printf '%02d' "$i")
  w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "img/$f.mp4")
  h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "img/$f.mp4")
  if [ "$w" -gt "$h" ]; then vf="scale=960:-2"; else vf="scale=-2:960"; fi
  ffmpeg -loglevel error -y -i "img/$f.mp4" -t 18 -an -vf "$vf,fps=24" \
    -c:v libx264 -crf 29 -preset veryfast -pix_fmt yuv420p -movflags +faststart "public/videos/$n.mp4"
  ffmpeg -loglevel error -y -ss 1 -i "public/videos/$n.mp4" -frames:v 1 -q:v 4 "public/artworks/v$n.jpg"
  size=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "public/videos/$n.mp4")
  echo "$n ($f) -> $size, $(( $(stat -f%z "public/videos/$n.mp4") / 1024 )) KB"
done
echo done
