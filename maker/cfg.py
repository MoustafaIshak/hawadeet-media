"""per-story settings. cast string: "id:TYPE:name|alias" ; TYPE = B boy, G girl, b/g little boy/girl, W woman (hijab), V woman (no hijab, hair wrap), M man, OW/OV/OM = grandparents"""
SH = ['#1e88e5', '#ff7043', '#43a047', '#8e24aa', '#ec407a', '#fdd835', '#00897b', '#ef5350']; HJ = [('#ce93d8', '#3949ab'), ('#f48fb1', '#00897b'), ('#90caf9', '#6d4c41'), ('#ffcc80', '#3949ab')]
MC = ['#37474f', '#5d4037', '#6a1b9a', '#1565c0']
STD = {'mama': ('W', 'ماما'), 'baba': ('M', 'بابا')}
def build_cast(s):
    out = {}; first = None; n = dict(k=0, w=0, m=0); seed = sum(map(ord, s))
    for i, it in enumerate(s.split(' ')):
        p = it.split(':'); cid = p[0]; ty, nm = (p[1], p[2]) if len(p) > 2 else STD[cid]; sk = p[3] if len(p) > 3 else None; first = first or cid; o = {'ph': round(.3 + i * .55, 2)}
        if sk: o['skin'] = {'d': '#8d5a3b', 'm': '#c68a5e', 'l': '#fbdcc0'}[sk[0]]
        if ty in 'BGbg':
            c = SH[(seed + n['k'] * 3) % 8]; n['k'] += 1; o.update(shirt=c, hair='#2b2140' if ty in 'Bb' or sk else '#4e342e')
            if ty in 'Gg': o.update(girl=True, bow='#e53935' if c == '#fdd835' else '#ffd54f')
            if ty in 'bg': o['small'] = True
            t = 'kid'
        elif ty in ('W', 'OW'): h, d = HJ[(seed + n['w']) % 4] if ty == 'W' else ('#eeeeee', '#6d4c41'); n['w'] += 1; o.update(hijab=h, dress=d); t = 'woman'
        elif ty in ('V', 'OV'): o.update(wrap='#fdd835' if ty == 'V' else '#bdbdbd', dress='#ec407a' if ty == 'V' else '#7e57c2'); t = 'woman'; n['w'] += 1
        else: o.update(coat=MC[(seed + n['m']) % 4]); n['m'] += 1; t = 'man'
        if ty[0] == 'O': o['old'] = True
        if ty == 'OM': o['hair'] = '#eeeeee'
        out[cid] = {'t': t, 'o': o, 'names': nm.replace('_', ' ').split('|')}
    return out, first
COUNTRY = {'فرنسا': dict(flag='🇫🇷', map='France'), 'مصر': dict(flag='🇪🇬', map='Egypt'), 'الأردن': dict(flag='🇯🇴', map='Jordan'), 'بريطانيا': dict(flag='🇬🇧', map='United Kingdom'), 'أمريكا': dict(flag='🇺🇸', map='United States of America'), 'كندا': dict(flag='🇨🇦', map='Canada'), 'أستراليا': dict(flag='🇦🇺', map='Australia'), 'إندونيسيا': dict(flag='🇮🇩', map='Indonesia'), 'ماليزيا': dict(flag='🇲🇾', map='Malaysia'), 'تايلاند': dict(flag='🇹🇭', map='Thailand'), 'ألمانيا': dict(flag='🇩🇪', map='Germany')}
CFG = {
 234: dict(cast='dima:G:ديما mama baba hala:V:الأستاذة_هالة|هالة old:OM:جدّو boy:b:ولد_صغيّر', bg='park', view='city', prop='vest', pkw=['سترة', 'السترة', 'سترات'], at=(35.93, 31.95), lm='🏛️', music='m1',
           words=['ديما', 'المتطوّعة!'], tmood='worried', bgkw=[(['رجعت البيت'], 'room')], block=['school']),
 235: dict(cast='abd:B:عبدالله mona:G:منى mama baba', bg='room', view='city', prop='🚂', pkw=['القطر', 'قطر', 'القضبان', 'محطّة', 'المحطّة'], at=(-.12, 51.5), lm='🎡', words=['زهقاااان!', 'محدّش بيلعب!'], tmood='sad', block=['school', 'city', 'kitchen']),
 236: dict(cast='karim:B:كريم baba mama', bg='screens', view='screens', prop='juice', pkw=['العصير', 'عصير'], at=(-74, 40.7), lm='🗽', words=['عصير', 'بيطيّر؟!'], tmood='o'),
 237: dict(cast='lama:G:لمى mama baba', bg='room', view='snow', prop='shovel', pkw=['جاروف', 'الجاروف'], at=(-79.4, 43.7), lm='🍁', words=['بحبّكم', 'قدّ السما!'], tmood='happy', hook_bg='snow', arrive='snow', bgkw=[(['المطبخ'], 'kitchen'), (['الشبّاك', 'المواعين'], 'room'), (['التلج', 'لبست الجاكيت', 'صباح'], 'snow')]),
 238: dict(cast='ziad:B:زياد baba sara:V:الكابتن_سارة|سارة|الكابتن', bg='pool', view='beach', arrive='beach', prop='🛟', pkw=['العوّامات', 'عوّامتين', 'بالعوّامات'], at=(151.2, -33.9), lm='🦘', words=['الميّة', 'غويطة!'], tmood='worried'),
 239: dict(cast='ghazal:G:غزل mama kadek:OV:الجدّة_كادك|كادك|الجدّة|جدّة:m', bg='market', view='beach', arrive='beach', prop='hat', pkw=['طاقية', 'الطاقية', 'الخوص', 'خوص'], at=(115.2, -8.6), lm='🌴', words=['مجرّد', 'قشّ؟!'], tmood='angry', block=['beach', 'room']),
 240: dict(cast='hashem:B:هاشم baba mama aya:g:آية', bg='tower', view='city', bg_at={5: 'city', 6: 'city', 7: 'city'}, prop='🔭', pkw=['منظار', 'المنظار'], at=(101.7, 3.15), lm='🏙️', words=['أنا خايف', 'من العالي!'], tmood='worried', block=['park', 'room']),
 241: dict(cast='nadine:G:نادين mama som:OV:الجدّة_سومجاي|سومجاي|الجدّة:m', bg='float', view='float', prop='fan', pkw=['المروحة', 'مروحة', 'مراوح'], at=(100.5, 13.75), lm='🛶', words=['هاتي', 'دي!'], tmood='angry', block=['market', 'beach', 'park']),
 242: dict(cast='teem:B:تيم mama baba yonas:M:الأستاذ_يوناس|يوناس', bg='room', view='city', arrive='city', prop='🎒', pkw=['الشنطة', 'شنطة'], at=(13.4, 52.5), lm='🚆', words=['القطر', 'هيفوت!'], tmood='worried', bgkw=[(['المدرسة', 'الأستاذ يوناس', 'حصّة'], 'school'), (['ماما قعدت', 'ورقة وقال'], 'room')], block=['city']),
 207: dict(cast='sufyan:B:سفيان baba pierre:OM:جدّو_بيير|بيير|جدّو', bg='pebble', view='pebble', prop='🎣', pkw=['سنّارة', 'السنّارة'], props={'رماها': '🎣', 'رمى بالراحة': '🎣', 'العوّامة': '🎣', 'شدّ بالراحة': '🎣', 'اصطدت': '🐟', 'سمكة صغيّرة بتلمع': '🐟', 'السمكة الصغيّرة': '🐟'}, by=[('بقيت أسوق', 'sufyan'), ('أنا اصطدت', 'sufyan')], at=(7.26, 43.7), lm='⛵', hold_by={'ماسك سنّارة': 'pierre', 'وإدّاله سنّارة': 'pierre', 'شدّ بالراحة': 'sufyan'}, words=['فين', 'السمك؟!'], tmood='angry', block=['beach', 'room', 'park'],
           look=dict(sufyan=dict(shirt='#1e88e5'), baba=dict(coat='#37474f'), pierre=dict(coat='#5d4037'))),
 209: dict(cast='bishoy:B:بيشوي merola:G:ميرولا mama:V:ماما baba nadia:V:الأستاذة_نادية|نادية|الأستاذة', bg='temple', view='temple', prop='🖍️', pkw=['قلم فلوماستر', 'هكتب اسمي', 'القلم'], props={'هرسم قلب': '❤️', 'كرّاسة': '📓', 'رسم عصفورة': '🐦', 'رسمت عين': '🎨', 'صوّرتهم': '📷'}, by=[('استنّوا يا حبايبي!', 'nadia'), ('أيوه... ناس', 'nadia')], at=(32.66, 25.72), lm='🏛️', hold_by={'صوّرتهم': 'mama'}, words=['ما تكتبش', 'عليها!'], tmood='o', block=['room', 'city', 'park', 'school', 'night'],
           look=dict(bishoy=dict(shirt='#ff7043'), merola=dict(shirt='#7e57c2', bow='#ffd54f'), mama=dict(dress='#5c6bc0', wrap=None, hair='#4e342e', band='#ffd54a'), nadia=dict(dress='#00a08a', wrap=None, hair='#3a2414', band='#ff7fa8'), baba=dict(coat='#37474f'))),
}
