#!/bin/bash
# story.sh DOC : gen -> render (2 workers) -> splice
set -e
D=$1; W=/root/fix/work/$D
python3 /root/fix/gen/gen.py $D > $W.gen.log 2>&1 || { cat $W.gen.log; exit 1; }
N=$(python3 -c "import json;print(len(json.load(open('$W/spec.json'))['scenes']))")
A=$(python3 -c "print(' '.join(str(i) for i in range($N) if i%2==0))"); B=$(python3 -c "print(' '.join(str(i) for i in range($N) if i%2==1))")
python3 /root/fix/engine/render.py $W/spec.json $W/scenes $A > $W.r1.log 2>&1 &
python3 /root/fix/engine/render.py $W/spec.json $W/scenes $B > $W.r2.log 2>&1 &
wait
python3 /root/fix/engine/splice.py $D
echo DONE $D
