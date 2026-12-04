#!/bin/zsh
# sheet.sh <dir> [cols] [width]: tile t*.png in time order into <dir>/sheet.png
d=$(cd $1 && pwd); cols=${2:-4}; w=${3:-480}
files=($(ls $d/t*.png | sed -E 's/.*\/t([0-9.]+)\.png/\1 &/' | sort -n | cut -d' ' -f2))
n=${#files}; rows=$(( (n + cols - 1) / cols ))
list=$d/.list.txt; : > $list
for f in $files; do echo "file '$f'" >> $list; echo "duration 1" >> $list; done
echo "file '${files[-1]}'" >> $list
ffmpeg -v error -y -f concat -safe 0 -i $list -vf "scale=$w:-1,tile=${cols}x${rows}" -frames:v 1 $d/sheet.png
