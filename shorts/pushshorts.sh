#!/bin/bash
# pushshorts.sh EP... : each Short on its own branch, prints the direct link
cd ${MEDIA:-/tmp/tb/m} || exit 1
for e in "$@"; do grep -q "^$e " /root/fix/urlsshorts.txt 2>/dev/null && continue; n=short-$e
git checkout -q --orphan $n && git rm -rfq --cached . ; git clean -fdq; mkdir -p $n; cp /root/sh/out/$e.mp4 $n/$n.mp4; git add $n; git commit -qm "short $e"
if git push -q origin $n 2>/tmp/perr; then echo "$e https://raw.githubusercontent.com/MoustafaIshak/hawadeet-media/$(git rev-parse HEAD)/$n/$n.mp4" | tee -a /root/fix/urlsshorts.txt; else echo "PUSHFAIL $e"; tail -2 /tmp/perr; fi; done
