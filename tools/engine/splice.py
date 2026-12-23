#!/usr/bin/env python3
"""splice.py DOC -> /root/fix/work/DOC/final.mp4 (new scenes over old video, old audio)"""
import sys, json, glob, subprocess
doc = sys.argv[1]; W = f'/root/fix/work/{doc}'
spec = json.load(open(f'{W}/spec.json')); plan = json.load(open(f'{W}/plan.json'))
ep = plan['ep']; old = glob.glob(f'/root/fix/old/{ep}-*.mp4')[0]
n = int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',old],capture_output=True,text=True).stdout.strip())
new = plan['new']  # [[a,b],...] in order, scene i -> sNN.mp4
parts = []; cur = 0
for i, (a, b) in enumerate(new):
    if a > cur: parts.append(('old', cur, a))
    parts.append(('new', i, b - a)); cur = b
if cur < n: parts.append(('old', cur, n))
lst = []
for k, p in enumerate(parts):
    f = f'{W}/part{k:02d}.mp4'
    if p[0] == 'old':
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',old,'-vf',f'select=between(n\\,{p[1]}\\,{p[2]-1}),setpts=N/25/TB','-an','-r','25','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',f],check=True)
    else:
        f = f'{W}/scenes/s{p[1]:02d}.mp4'
    lst.append(f"file '{f}'")
open(f'{W}/list.txt','w').write('\n'.join(lst))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',f'{W}/list.txt','-i',old,'-map','0:v','-map','1:a','-c:v','libx264','-crf','20','-preset','veryfast','-r','25','-pix_fmt','yuv420p','-c:a','copy','-shortest','-movflags','+faststart',f'{W}/final.mp4'],check=True)
d = lambda f: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
print('old', n, round(d(old), 2), 'new', round(d(f'{W}/final.mp4'), 2))
