import subprocess, numpy as np, sys, json, glob, os
def frames(f):
    W,H=96,54
    p=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(p,np.uint8).reshape(-1,H,W,3).astype(int)
out={}
for f in sorted(glob.glob('/root/fix/old/*.mp4')):
    a=frames(f); n=len(a)
    c=np.stack([a[:,1:4,1:4],a[:,1:4,-4:-1],a[:,-4:-1,1:4],a[:,-4:-1,-4:-1]],1).reshape(n,-1,3).mean(1)
    dark=(np.abs(c-np.array([40,20,63])).sum(1)<30)
    starts=[i for i in range(1,n) if dark[i] and not dark[i-1]]
    # keep short runs only
    st=[]
    for s in starts:
        j=s
        while j<n and dark[j]: j+=1
        if j-s<=40: st.append(s)
    # hook end: first frame with purple dominance (r>g+30,b>g+30) mean
    m=a.reshape(n,-1,3).mean(1)
    purple=(m[:,2]>m[:,1]+25)&(m[:,0]>m[:,1]+5)
    he=next(i for i in range(n) if purple[i])
    key=os.path.basename(f)[:3]
    out[key]={'n':n,'hookEnd':he,'iris':st}
    print(key,n,he,len(st),st)
json.dump(out,open('/root/fix/bounds.json','w'))
