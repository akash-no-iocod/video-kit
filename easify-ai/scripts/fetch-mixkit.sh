#!/usr/bin/env bash
# Download the Mixkit music + SFX the mix uses into audio/mixkit/ (not committed: Mixkit's licence
# allows use in a video, not redistributing the files). Free for commercial use, no credit; check
# https://mixkit.co/license/ before release. Usage: scripts/fetch-mixkit.sh   (from easify-ai/)
set -euo pipefail
cd "$(dirname "$0")/../audio"; mkdir -p mixkit
ids=$(grep -oE "'[sm][0-9]+(\.mp3)?'" mix.py | tr -d "'" | sed 's/\.mp3$//' | sort -u)
for id in $ids; do
  f="mixkit/$id.mp3"; [ -s "$f" ] && continue
  n=${id:1}
  if [ "${id:0:1}" = m ]; then url="https://assets.mixkit.co/music/$n/$n.mp3"
  else url="https://assets.mixkit.co/active_storage/sfx/$n/$n-preview.mp3"; fi
  echo "get $id"; curl -sfL -o "$f" "$url"
done
echo "done: $(ls mixkit/*.mp3 | wc -l | tr -d ' ') files"
