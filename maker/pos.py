"""pos.py VIDEO... : where the intro song and the outro song sit inside a finished video."""
import sys,subprocess,numpy as np
from scipy.signal import fftconvolve
def pcm(p):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def find(a,b):
    c=fftconvolve(a,b[::-1],'valid');e=np.sqrt(np.maximum(fftconvolve(a**2,np.ones(len(b)),'valid'),1e-9)*np.sum(b**2));r=c/e;i=int(np.argmax(r));return i/8000,float(r[i])
if __name__=='__main__':
    I=pcm('/root/fix/new/common/intro.wav');O=pcm('/root/fix/new/common/outro.wav')
    for v in sys.argv[1:]:
        a=pcm(v);print(v.split('/')[-1],'dur %.2f'%(len(a)/8000),'intro %.2f (%.2f)'%find(a,I[:8*8000]),'outro %.2f (%.2f)'%find(a,O[:12*8000]))
