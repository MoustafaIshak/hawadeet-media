#!/bin/bash
# renders every voiced story that is not finished, after the remake batch is done; safe to restart
cd /root/fix/new
while pgrep -f "[b]atch.sh" >/dev/null; do sleep 10; done
while true; do n=0; for d in $(ls -d [23]* | sort -n); do if [ -f $d/words.json ] && [ ! -f $d/DONE ] && [ ! -f $d/FAIL ]; then n=1; s=$(date +%s); bash make.sh $d >> queue.log 2>&1 || { touch $d/FAIL; echo FAIL $d >> queue.log; }; echo "$d $(( $(date +%s)-s ))s" >> queue.log; fi; done; [ $n = 0 ] && sleep 15; done
