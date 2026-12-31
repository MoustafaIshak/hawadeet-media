#!/usr/bin/env python3
"""asm.py DOC -> final.mp4 from rendered scenes + songs + audio.wav"""
import sys, json, subprocess
W = f'/root/fix/new/{sys.argv[1]}'; P = json.load(open(f'{W}/plan.json')); C = '/root/fix/new/common'
open(f'{W}/list.txt', 'w').write('\n'.join(f"file '{C}/{o}.mp4'" if isinstance(o, str) else f"file '{W}/scenes/s{o:02d}.mp4'" for o in P['order']))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/list.txt', '-i', f'{W}/audio.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'{W}/final.mp4'], check=True)
print('DONE', sys.argv[1], subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{W}/final.mp4'], capture_output=True, text=True).stdout.strip(), P['total'])
