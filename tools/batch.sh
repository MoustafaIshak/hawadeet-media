#!/bin/bash
for d in "$@"; do rm -rf work/$d; mkdir -p work/$d; bash engine/story.sh $d >> batch.log 2>&1 || echo FAIL $d >> batch.log; done
echo ALLDONE >> batch.log
