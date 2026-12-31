"""keep.py DOC VIDEO : prepare a redraw of a finished video over its untouched soundtrack (script.txt, words.json, voice.mp3, keep.json). Then: make.sh DOC 2d|3d"""
import sys,os,json,subprocess
sys.path.insert(0,'/root/fix/new');from pos import pcm,find
from script import script
d,v=sys.argv[1:3];W=f'/root/fix/new/{d}';os.makedirs(W,exist_ok=True);L=9.92
I=pcm('/root/fix/new/common/intro.wav');O=pcm('/root/fix/new/common/outro.wav');a=pcm(v);i,ri=find(a,I[:64000]);o,ro=find(a,O[:96000]);print(d,'intro %.2f (%.2f) outro %.2f (%.2f)'%(i,ri,o,ro));assert ri>.9 and ro>.9 and i<30
open(f'{W}/script.txt','w').write(script(int(d)))
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-filter_complex',f'[0:a]asplit[x][y];[x]atrim=0:{i},asetpts=PTS-STARTPTS[p];[y]atrim={i+L}:{o},asetpts=PTS-STARTPTS[q];[p][q]concat=n=2:v=0:a=1','-b:a','192k',f'{W}/voice.mp3'],check=True)
subprocess.run(['python3','/root/fix/new/align.py',W],check=True)
w=json.load(open(f'{W}/words.json'))
for x in w:
    if x['p']>0: x['t0']=round(x['t0']+L,3);x['t1']=round(x['t1']+L,3)
json.dump(w,open(f'{W}/words.json','w'),ensure_ascii=False)
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-vn','-b:a','192k',f'{W}/voice.mp3'],check=True)
json.dump({'intro':[round(i,3),round(i+L,3)],'outro':round(o,3),'src':v},open(f'{W}/keep.json','w'))
