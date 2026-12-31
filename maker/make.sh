#!/bin/bash
# make.sh DOC [LOOK] : plan -> render (2 workers) -> assemble.  LOOK = old (default) | 2d | 3d ; it is remembered in DOC/look
set -e
D=$1; W=/root/fix/new/$D; cd /root/fix/new; [ -n "$2" ] && echo $2 > $W/look; L=$(cat $W/look 2>/dev/null || echo old)
python3 mk.py $D > $W/mk.log; python3 thumb.py $D
N=$(python3 -c "import json;print(len(json.load(open('$W/spec.json'))['scenes']))")
if [ $L = old ]; then R="python3 ../engine2/render.py $W/spec.json $W/scenes"; else R="python3 ../engine3/render3.py $W/spec.json $W/scenes $L"; fi
$R $(seq 0 2 $((N-1))) > $W/r1.log 2>&1 &
$R $(seq 1 2 $((N-1))) > $W/r2.log 2>&1 &
wait; python3 asm.py $D && touch $W/DONE
