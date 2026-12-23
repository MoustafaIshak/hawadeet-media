#!/usr/bin/env python3
"""gen.py DOC -> /root/fix/work/DOC/spec.json (hook + re-rendered story scenes) and plan.json (splice plan)"""
import sys, json, re, os
sys.path.insert(0, os.path.dirname(__file__))
from casts import STORIES
FPS = 25
CAP = {207: 'عادل جري لوحده لطرف المعدّية', 208: 'ليان زعّقت على مشجّعة الفريق التاني', 209: 'أنس كان عايز أكل المحل',
       210: 'تقى صوّرت الستّ ليلى من غير ما تسألها!', 211: 'يوسف رمى عجلته في نص الرصيف', 212: 'مريم بتقول: بعد شوية!',
       213: 'آدم بيكرمش الورقة كل ما البرج يطلع مايل', 214: 'الجزمة الجديدة بقت بنّي!', 215: 'عمر قال للفريق التاني: إنتو ضعاف!',
       216: 'جنى خدت الكوباية بإيد واحدة', 217: 'ريّان بيقول: الحساب ممل!', 218: 'ملك قالت لصاحبتها: أحلى رسمة!',
       219: 'مالك بيقول: الحساب صعب وممل', 220: 'هنا قالت: وإحنا مالنا؟', 221: 'يحيى قاعد على الكنبة والكل بيشتغل'}

doc = int(sys.argv[1]); cfg = STORIES[doc]; ep = cfg['ep']
story = json.load(open('/root/fix/gen/stories.json'))[str(doc)]
B = json.load(open('/root/fix/bounds.json'))[str(ep)]
ir = B['iris']; hookEnd = B['hookEnd']
paras = story['paras']
mi = next(i for i, p in enumerate(paras) if i > 7 and 'وعارفين' in p)
pre, post = paras[2:6], paras[7:mi]
cast = cfg['cast']; hero = cfg['hero']

TAG = re.compile(r'\[([^\]]*)\]')
def segs(p):
    out = []
    for part in re.split(r'\[pause\]', p):
        tags = ','.join(TAG.findall(part)); txt = TAG.sub('', part).strip()
        if txt: out.append({'tags': tags, 'text': txt})
    return out

def align(paralist, durs):
    S = []; pb = []
    for pi, p in enumerate(paralist):
        for s in segs(p): S.append(s); pb.append(pi)
    L = [len(s['text']) for s in S]; sp = [max(1, d - 2.7) for d in durs]
    rate = sum(sp) / sum(L); n, k = len(S), len(durs)
    INF = 1e18; dp = [[INF] * (n + 1) for _ in range(k + 1)]; bk = [[0] * (n + 1) for _ in range(k + 1)]
    dp[0][0] = 0
    for j in range(1, k + 1):
        for e in range(1, n + 1):
            for s0 in range(j - 1, e):
                if dp[j - 1][s0] >= INF: continue
                c = (sp[j - 1] - rate * sum(L[s0:e])) ** 2
                if pb[s0] != pb[e - 1]: c += 400
                if s0 > 0 and pb[s0] == pb[s0 - 1]: c += 15   # prefer scene start at paragraph start
                v = dp[j - 1][s0] + c
                if v < dp[j][e]: dp[j][e] = v; bk[j][e] = s0
    res = []; e = n
    for j in range(k, 0, -1):
        s0 = bk[j][e]; res.append(S[s0:e]); e = s0
    return res[::-1]

def short(s, n):
    s = s.strip().strip('«»"')
    if len(s) <= n: return s
    cut = s[:n]; cut = cut[:cut.rfind(' ')] if ' ' in cut else cut
    return cut.rstrip('،,.') + '...'

VERB = r'(?:قال|قالت|قآلت|سأل|سألت|ردّ|ردّت|رد|زعّق|زعّقت|صرخ|صرخت|نادى|نادت|همس|همست|كمّل|كمّلت)'
def who_in(text, ids):
    best = None
    for cid in ids:
        for nm in cast[cid]['names']:
            i = text.find(nm)
            if i >= 0 and (best is None or i < best[0]): best = (i, cid)
    return best[1] if best else None

def mood_of(tags):
    t = tags.lower()
    if 'crying' in t: return 'sad', 'tears'
    if any(w in t for w in ['sad', 'ashamed', 'sorry']): return 'sad', None
    if any(w in t for w in ['scared', 'worried', 'nervous', 'afraid']): return 'worried', None
    if any(w in t for w in ['angry', 'annoyed', 'frustrated', 'grumpy', 'impatient', 'shouting']): return 'angry', 'angry'
    if any(w in t for w in ['surprised', 'amazed', 'shocked']): return 'o', None
    if any(w in t for w in ['confused', 'curious', 'thoughtful']): return 'smile', 'q'
    if any(w in t for w in ['happy', 'joyful', 'excited', 'proud', 'cheerful', 'laugh', 'giggl']): return 'happy', None
    return None, None

ACT = [(r'جري|جريت|جروا|بيجري|يجري|بتجري|اجري', 'run'), (r'نطّ|نطت|نطّت|قفز|بينطّ', 'jump'), (r'حضن|حضنت|حضنه|حضنها', 'hug'),
       (r'شاور|شاورت', 'point'), (r'سقّف|صقّف|هيّص|هيّصوا|شجّع|بتشجّع|يشجّع', 'up'), (r'رقص|رقصت', 'jump'), (r'لوّح|سلّم|سلّمت', 'wave'),
       (r'دخل|دخلت|دخلوا|وصل|وصلت|رجع|رجعت|راح|راحت|مشي|مشيت', 'walk')]

def voice_who(tags, ids, last):
    t = tags.lower()
    if 'boy voice' in t or 'girl voice' in t or 'child' in t: return hero
    if 'old man' in t or 'man voice' in t and 'woman' not in t:
        for c in ids:
            if cast[c]['t'] == 'man': return c
    if 'woman' in t or 'grandma' in t:
        for c in ids:
            if cast[c]['t'] == 'woman': return c
    return None

def bg_for(text, default):
    best = None
    for kws, bg in cfg['bgkw'] + [(['المدرسة', 'الفصل'], 'school'), (['الماتش', 'الملعب', 'الإستاد', 'الاستاد'], 'pitch'),
                                    (['المطبخ'], 'kitchen'), (['بالليل', 'السرير', 'نامت', 'نام '], 'night'), (['السوق'], 'market'),
                                    (['الجنينة', 'الحديقة'], 'park'), (['الشط', 'البحر'], 'beach'), (['البيت', 'الأوضة'], 'room')]:
        for kw in kws:
            i = text.find(kw)
            if bg in cfg.get('block', []): continue
            if i >= 0 and (best is None or i < best[0]): best = (i, bg)
    return best[1] if best else default

POS = {1: [800], 2: [560, 1040], 3: [420, 800, 1180], 4: [330, 640, 960, 1270]}

def build_scene(sg, frames, prev_ids, prev_bg):
    dur = frames / FPS; text = ' '.join(s['text'] for s in sg)
    ids_all = list(cast)
    present = [hero]; first_beat = {hero: 0}
    for bi, s in enumerate(sg):
        for cid in ids_all:
            if cid in present: continue
            if any(nm in s['text'] for nm in cast[cid]['names']):
                present.append(cid); first_beat[cid] = bi
    present = present[:4]
    bg = bg_for(text, prev_bg or cfg['bg'])
    # timing
    L = [len(s['text']) for s in sg]; t0 = .7; span = max(1.0, dur - 2.7)
    starts = []; acc = 0
    for l in L: starts.append(t0 + span * acc / sum(L)); acc += l
    beats = []; last_speaker = None; hold_any = False
    for bi, s in enumerate(sg):
        txt, tags = s['text'], s['tags']
        b = {'t0': round(starts[bi], 2), 't1': round(starts[bi + 1] if bi + 1 < len(sg) else dur - .5, 2), 'mood': {}, 'act': {}, 'fx': {}}
        m = re.search(VERB + r'[^:]{0,25}:\s*(.+)$', txt)
        if m:
            pre_t = txt[:m.start()]; quote = m.group(1)
            sp = who_in(pre_t, present) or voice_who(tags, present, last_speaker) or hero
            b['who'] = sp; b['text'] = short(quote, 48); last_speaker = sp
            subj = sp
        elif ('voice' in tags) and not any(nm in txt for c in present for nm in cast[c]['names'][:1]):
            sp = voice_who(tags, present, last_speaker) or last_speaker or hero
            if sp not in present: sp = hero
            b['who'] = sp; b['text'] = short(txt, 48); subj = sp
        else:
            b['pill'] = True; b['text'] = short(txt, 46); subj = who_in(txt, present) or hero
        md, fx = mood_of(tags)
        if md: b['mood'][subj] = md
        if fx: b['fx'][subj] = fx
        for pat, a in ACT:
            if re.search(pat, txt):
                if a == 'walk' and (bi == 0 or subj != hero): continue
                b['act'][subj] = a; break
        if 'happy' == md and bi == len(sg) - 1 and not b['act']: b['fx'][subj] = 'sparkles'
        if any(k in txt for k in cfg['pkw']): b['hold'] = subj if cast[subj]['t'] == 'kid' else hero; b['prop'] = cfg['prop']; hold_any = True
        beats.append(b)
    n = len(present); xs = POS[n]
    order = sorted(present, key=lambda c: (c != hero, list(cast).index(c)))
    if n >= 2: order = order[1:2] + order[:1] + order[2:] if n == 3 else order
    chars = []
    for c, x in zip(order, xs):
        opt = {}
        if c not in prev_ids and first_beat.get(c, 0) > 0: opt['at'] = max(.2, beats[first_beat[c]]['t0'] - .4)
        chars.append([c, x, opt])
    enter = [c for c in present if c not in prev_ids and first_beat.get(c, 0) == 0]
    for c, x, opt in chars:
        if c in enter: continue
    return {'dur': dur, 'frames': frames, 'bg': bg, 'chars': chars, 'enter': enter, 'beats': beats, 'iris': True}, present, bg

def run():
    scenes = []; plan = {'ep': ep, 'new': []}
    # hook
    hdur = hookEnd / FPS
    other = next((c for c in cast if c != hero), None)
    hook = {'dur': hdur, 'frames': hookEnd, 'bg': cfg['bg'], 'iris': False,
            'chars': [[hero, 620, {}], [other, 1080, {}]], 'enter': [hero],
            'beats': [{'t0': .4, 't1': hdur - 2.6, 'pill': True, 'text': CAP[ep], 'mood': {hero: 'worried'}, 'act': {hero: 'run'}, 'dx': {hero: 120}, 'fx': {hero: 'q'}},
                      {'t0': hdur - 2.6, 't1': hdur + 1, 'pill': True, 'text': 'يا ترى هيحصل إيه؟ 🤔', 'color': '#e53935', 'mood': {hero: 'o', other: 'worried'}, 'act': {}, 'fx': {}}]}
    scenes.append(hook); plan['new'].append([0, hookEnd])
    prev_ids = [hero, other]; prev_bg = None
    for group, scidx in [(pre, range(1, 7)), (post, range(8, 12))]:
        durs = [(ir[k + 1] - ir[k]) / FPS for k in scidx]
        al = align(group, durs)
        prev_bg = None
        for k, sg in zip(scidx, al):
            sc, prev_ids, prev_bg = build_scene(sg, ir[k + 1] - ir[k], prev_ids, prev_bg)
            sc['idx'] = k; scenes.append(sc); plan['new'].append([ir[k], ir[k + 1]])
    spec = {'prop': cfg['prop'], 'cast': {k: {'t': v['t'], 'o': v['o'], 'prop': cfg['prop'] if k == hero else None} for k, v in cast.items()}, 'hero': hero, 'scenes': scenes}
    os.makedirs(f'/root/fix/work/{doc}', exist_ok=True)
    json.dump(spec, open(f'/root/fix/work/{doc}/spec.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(plan, open(f'/root/fix/work/{doc}/plan.json', 'w'))
    for i, s in enumerate(scenes):
        print(i, s.get('idx'), round(s['dur'], 1), s['bg'], [c[0] for c in s['chars']], ' | '.join((b.get('who') or 'P') + ':' + b['text'][:30] for b in s['beats']))
run()
