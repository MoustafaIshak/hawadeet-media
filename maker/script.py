"""script.py DOC -> prints the exact narration text (hook + story) and saves DOC/script.txt"""
import re, sys, glob, os
sys.path.insert(0, '/root/fix/new'); from hooks import HOOK
AR = '٠١٢٣٤٥٦٧٨٩'
FIX = [('أحد عشر', 'حداشر'), ('اثنا عشر', 'اتناشر')]
def block(doc):
    ar = ''.join(AR[int(c)] for c in str(doc))
    for f in sorted(glob.glob('/root/scripts/b[0-9][0-9].md')):
        for b in re.split(r'\n(?=## )', open(f).read()):
            if b.startswith(f'## {ar}.'): return b
def script(doc):
    P = [l.strip() for l in block(doc).split('\n') if l.strip().startswith('[')]; t = '\n\n'.join(p + ' [long pause]' for p in [HOOK[doc]] + P)
    for a, b in FIX: t = t.replace(a, b)
    return t[:-len(' [long pause]')]
if __name__ == '__main__':
    for d in map(int, sys.argv[1:]):
        os.makedirs(f'/root/fix/new/{d}', exist_ok=True); open(f'/root/fix/new/{d}/script.txt', 'w').write(script(d)); print(d, len(script(d)))
