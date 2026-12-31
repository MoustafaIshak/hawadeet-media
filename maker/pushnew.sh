#!/bin/bash
# pushnew.sh NAME... (NAME = ep-slug): final video + thumbnail, one branch each
cd ${MEDIA:-/tmp/tb/m} || exit 1
for n in "$@"; do e=${n%%-*}; grep -q "^$e " /root/fix/urlsnew.txt 2>/dev/null && continue
git checkout -q --orphan $n && git rm -rfq --cached . ; git clean -fdq; mkdir -p $n
cp /root/fix/new/$((e+12))/final.mp4 $n/$n-youtube.mp4; cp /root/fix/new/$((e+12))/thumb.jpg $n/thumb.jpg
git add $n; git commit -qm "ep $e"
if git push -q origin $n 2>/tmp/perr; then echo "$e https://raw.githubusercontent.com/MoustafaIshak/hawadeet-media/$(git rev-parse HEAD)/$n/$n-youtube.mp4" | tee -a /root/fix/urlsnew.txt; else echo "PUSHFAIL $e"; tail -2 /tmp/perr; fi; done
