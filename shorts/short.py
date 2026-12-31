#!/usr/bin/env python3
"""short.py EP -> out/EP.mp4 : 1080x1920 YouTube Short = thumbnail frame + hook + first story scenes + end card"""
import sys, json, subprocess, os
ep = sys.argv[1]; FPS = 25
B = json.load(open('/root/sh/bounds.json'))[ep]
ir, he = B['iris'], B['hookEnd']
MAX = 52.0
k = 2
while k + 1 < 7 and (he + ir[k + 1] - ir[1]) / FPS <= MAX: k += 1
src = f'/root/sh/src/{ep}.mp4'; os.makedirs('/root/sh/out', exist_ok=True)
a1, a2 = ir[1] / FPS, (ir[k] - ir[1]) / FPS
T0, TE = 0.6, 2.6
fg = "scale=-2:860,crop=1080:860"
bgf = "scale=-2:1920,crop=1080:1920,boxblur=24:2,eq=brightness=-0.12"
fc = (
    # thumbnail intro
    f"[0:v]scale=1920:1080,setsar=1,split[t1][t2];[t1]{bgf}[tb];[t2]{fg}[tf];[tb][tf]overlay=0:540[ti];[ti][5:v]overlay=0:0:shortest=1,trim=duration={T0},setpts=PTS-STARTPTS,fps={FPS},format=yuv420p,setsar=1[vi];"
    # story = hook + scenes
    f"[1:v][1:a][2:v][2:a]concat=n=2:v=1:a=1[sv][sa];[sv]split[s1][s2];[s1]{bgf}[sb];[s2]{fg}[sf];[sb][sf]overlay=0:540[so];[so][7:v]overlay=0:0:shortest=1,fps={FPS},format=yuv420p,setsar=1[vs];"
    # end card
    f"[6:v]scale=1080:1920,trim=duration={TE},setpts=PTS-STARTPTS,fps={FPS},format=yuv420p,setsar=1[ve];"
    f"anullsrc=r=44100:cl=stereo,atrim=duration={T0}[ai];[3:a]atrim=duration={TE},afade=t=out:st=0.3:d={TE - 0.3},aresample=44100[ae];[sa]aresample=44100[as];"
    f"[vi][ai][vs][as][ve][ae]concat=n=3:v=1:a=1[v][a]")
cmd = ['ffmpeg', '-loglevel', 'error', '-y',
       '-loop', '1', '-t', str(T0), '-i', f'/root/sh/th/{ep}.jpg',
       '-t', str(he / FPS), '-i', src,
       '-ss', str(a1), '-t', str(a2), '-i', src,
       '-ss', str(ir[k] / FPS), '-t', str(TE), '-i', src,
       '-f', 'lavfi', '-i', 'anullsrc',
       '-loop', '1', '-t', str(T0), '-i', f'/root/sh/ov/{ep}.png',
       '-loop', '1', '-t', str(TE), '-i', f'/root/sh/ov/{ep}_end.png',
       '-loop', '1', '-t', str(he / FPS + a2), '-i', f'/root/sh/ov/{ep}.png',
       '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-r', str(FPS),
       '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', f'/root/sh/out/{ep}.mp4']
subprocess.run(cmd, check=True)
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'/root/sh/out/{ep}.mp4'], capture_output=True, text=True).stdout)
print(ep, 'scenes', k - 1, 'dur', round(d, 1))
