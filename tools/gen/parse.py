import re,json
AR='٠١٢٣٤٥٦٧٨٩'
def toint(s): return int(''.join(str(AR.index(c)) if c in AR else c for c in s))
files=['af7eba03-b04.md','bc1a6a7f-b05.md','cca3c9c2-b06.md','9cbcc36c-b07.md']
S={}
for f in files:
    t=open('/mnt/user-data/uploads/'+f).read()
    for blk in re.split(r'\n(?=## )',t):
        m=re.match(r'## ([٠-٩]+)\. (.+?) \((.+?)\)',blk)
        if not m: continue
        n=toint(m.group(1))
        chars=re.search(r'\*\*الشخصيات:\*\*\s*(.+)',blk).group(1)
        paras=[l.strip() for l in blk.split('\n') if l.strip().startswith('[')]
        S[n]={'title':m.group(2),'lesson':m.group(3),'chars':chars,'paras':paras}
json.dump(S,open('/root/fix/gen/stories.json','w'),ensure_ascii=False,indent=0)
for n in range(219,234):
    s=S[n]; print(n,s['title'],'|',s['chars'],'| paras',len(s['paras']), [i for i,p in enumerate(s['paras']) if 'تعرفوا' in p])
