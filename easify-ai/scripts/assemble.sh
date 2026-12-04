#!/usr/bin/env bash
# Join the five scene renders + the mix into the final MP4 (the v24 recipe).
# Usage (from easify-ai/): scripts/assemble.sh out/easify-ai-v25.mp4 [s01 s01b s02i s03 s04 mix]
# Defaults: out/s01.mp4 out/s01b.mp4 out/s02i.mp4 out/s03.mp4 out/s04.mp4 audio/mix.wav
# Every input goes through settb=1/15360,fps=30 (mixed timebases make xfade fail or drift).
# Dissolves: s01→s01b .15 s at 5.464, →s02i .12 s at 7.744, →s03 .45 s at 20.544; s04 is a hard cut.
# If a scene's length changes, every later offset moves by the same amount (offset = running length − dissolve).
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:?output.mp4}; A=${2:-out/s01.mp4}; B=${3:-out/s01b.mp4}; C=${4:-out/s02i.mp4}; Dd=${5:-out/s03.mp4}; E=${6:-out/s04.mp4}; M=${7:-audio/mix.wav}
ffmpeg -y -v error -i "$A" -i "$B" -i "$C" -i "$Dd" -i "$E" -i "$M" -filter_complex "\
[0:v]settb=1/15360,fps=30[a];[1:v]settb=1/15360,fps=30[b];[2:v]settb=1/15360,fps=30[c];[3:v]settb=1/15360,fps=30[d];[4:v]settb=1/15360,fps=30[e];\
[a][b]xfade=transition=fade:duration=0.15:offset=5.464[ab];[ab][c]xfade=transition=fade:duration=0.12:offset=7.744[abc];\
[abc][d]xfade=transition=fade:duration=0.45:offset=20.544[abcd];[abcd][e]concat=n=2:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -map 5:a -c:v libx264 -crf 16 -preset medium -c:a aac -b:a 256k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
