#!/bin/bash
# make.sh DOC : plan -> render (2 workers) -> assemble
set -e
D=$1; W=/root/fix/new/$D; cd /root/fix/new
python3 mk.py $D > $W/mk.log; python3 thumb.py $D
N=$(python3 -c "import json;print(len(json.load(open('$W/spec.json'))['scenes']))")
python3 ../engine2/render.py $W/spec.json $W/scenes $(seq 0 2 $((N-1))) > $W/r1.log 2>&1 &
python3 ../engine2/render.py $W/spec.json $W/scenes $(seq 1 2 $((N-1))) > $W/r2.log 2>&1 &
wait; python3 asm.py $D && touch $W/DONE
