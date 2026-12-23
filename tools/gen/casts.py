# per-story cast + settings for Jan 4–7 (doc 219–233 = ep 207–221)
K = lambda shirt, **o: {'t': 'kid', 'o': dict(shirt=shirt, **o)}
G = lambda shirt, bow='#ffd54f', **o: {'t': 'kid', 'o': dict(shirt=shirt, girl=True, bow=bow, hair=o.pop('hair', '#4e342e'), **o)}
WH = lambda hijab, dress, **o: {'t': 'woman', 'o': dict(hijab=hijab, dress=dress, **o)}
WW = lambda wrap, dress, **o: {'t': 'woman', 'o': dict(wrap=wrap, dress=dress, **o)}
M = lambda coat, **o: {'t': 'man', 'o': dict(coat=coat, **o)}

def C(d, names, ph):
    d = dict(d); d['names'] = names; d['o'] = dict(d['o'], ph=ph); return d

STORIES = {
 219: dict(ep=207, bg='sea', prop='🎫', pkw=['التذكرة', 'تذكرة'], hero='adel', cast={
   'adel': C(K('#1e88e5'), ['عادل'], .3), 'baba': C(M('#37474f'), ['بابا'], 1.7),
   'mama': C(WH('#ffcc80', '#3949ab'), ['ماما'], 2.1), 'ahmed': C(M('#1565c0'), ['عمّو أحمد', 'عمو أحمد', 'أحمد'], 1.1)},
   bgkw=[(['البحر الأزرق', 'السور', 'المعدّية', 'المعدية'], 'sea')]),
 220: dict(ep=208, bg='pitch', prop='🧣', pkw=['الشال', 'الشيلان', 'شال'], hero='layan', cast={
   'layan': C(G('#43a047'), ['ليان'], .4), 'baba': C(M('#37474f'), ['بابا'], 1.7),
   'caro': C(G('#e53935', bow='#fff176', skin='#8d5a3b', hair='#2b2140'), ['كارولينا', 'كارو'], 1.2)}, bgkw=[]),
 221: dict(ep=209, bg='room', prop='🍱', pkw=['العلبة', 'علبة', 'الأكل'], hero='anas', cast={
   'anas': C(K('#ff7043'), ['أنس'], .3), 'mama': C(WH('#f48fb1', '#00897b'), ['ماما'], 2.1),
   'rahul': C(K('#1e88e5', skin='#8d5a3b'), ['راهول'], 1.0), 'dabba': C(M('#eceff1', skin='#c68a5e'), ['الدبّاوالا', 'الدباوالا', 'العمّ', 'عمّو'], 1.4)},
   bgkw=[(['المدرسة', 'الفسحة', 'الفصل'], 'school'), (['الشارع', 'القطر', 'المحطّة'], 'city'), (['البيت', 'المطبخ'], 'room')]),
 222: dict(ep=210, bg='beach', prop='📷', pkw=['الكاميرا', 'صوّرت', 'صورة', 'تصوّر'], hero='taqa', cast={
   'taqa': C(G('#fdd835', bow='#e53935'), ['تقى'], .4), 'mama': C(WH('#90caf9', '#3949ab'), ['ماما'], 2.1),
   'layla': C(WW('#fdd835', '#ec407a'), ['ليلى', 'الستّ', 'الست'], 1.3)}, bgkw=[(['الورد', 'الكورنيش', 'الشارع'], 'city')]),
 223: dict(ep=211, bg='city', prop='🚲', pkw=['العجلة', 'عجلة', 'عجلتي'], hero='youssef', cast={
   'youssef': C(K('#e53935'), ['يوسف'], .3), 'baba': C(M('#37474f'), ['بابا'], 1.7),
   'ils': C(WW('#eeeeee', '#7e57c2', skin='#f6d0a8'), ['إيلس', 'الجدّة', 'الجدة'], 1.2)}, bgkw=[]),
 224: dict(ep=212, bg='room', prop='🕌', pkw=['السجّادة', 'السجادة', 'سجّادة'], hero='maryam', cast={
   'maryam': C(G('#8e24aa'), ['مريم'], .4), 'mama': C(WH('#e0f2f1', '#795548'), ['ماما'], 2.1),
   'baba': C(M('#37474f'), ['بابا'], 1.7), 'teta': C(WH('#eeeeee', '#6d4c41'), ['تيتة'], 1.2)},
   bgkw=[(['الجامع', 'المسجد'], 'mosque')]),
 225: dict(ep=213, bg='city', prop='🎨', pkw=['الفرشاة', 'رسم', 'الرسمة', 'ارسم'], hero='adam', cast={
   'adam': C(K('#1e88e5'), ['آدم'], .3), 'nour': C(G('#fdd835', bow='#e53935'), ['نور'], .9),
   'mama': C(WH('#f48fb1', '#00897b'), ['ماما'], 2.1), 'jean': C(M('#6d4c41', hair='#eeeeee'), ['جان', 'موسيو', 'الرسّام'], 1.4)}, bgkw=[(['البيت', 'الأوضة'], 'room')]),
 226: dict(ep=214, bg='room', prop='👟', pkw=['الجزمة', 'جزمة'], hero='roq', cast={
   'roq': C(G('#ec407a'), ['رقيّة', 'رقية'], .4), 'mama': C(WH('#ce93d8', '#3949ab'), ['ماما'], 2.1),
   'baba': C(M('#37474f'), ['بابا'], 1.7)}, bgkw=[(['المدرسة', 'الفسحة'], 'school'), (['الجنينة', 'الطين', 'برّه'], 'park')]),
 227: dict(ep=215, bg='pitch', prop='🏅', pkw=['الشارة', 'شارة'], hero='omar', cast={
   'omar': C(K('#1e88e5'), ['عمر'], .3), 'carlos': C(M('#2e7d32'), ['كارلوس', 'المدرّب', 'المدرب'], 1.6),
   'pablo': C(K('#e53935'), ['بابلو'], 1.0), 'mate': C(K('#ff9800', curly=True), ['صحابه', 'الفريق'], 1.9)}, bgkw=[]),
 228: dict(ep=216, bg='room', prop='🍵', pkw=['الكوباية', 'كوباية', 'الشاي'], hero='jana', cast={
   'jana': C(G('#00897b'), ['جنى'], .4), 'mama': C(WH('#ffcc80', '#3949ab'), ['ماما'], 2.1),
   'soon': C(WW('#bdbdbd', '#e91e63'), ['سون', 'الجدّة', 'الجدة'], 1.3)}, bgkw=[]),
 229: dict(ep=217, bg='night', prop='🚀', pkw=['الصاروخ', 'صاروخ'], hero='rayan', cast={
   'rayan': C(K('#f5f5f5'), ['ريّان', 'ريان'], .3), 'baba': C(M('#37474f'), ['بابا'], 1.7),
   'mama': C(WH('#90caf9', '#00897b'), ['ماما'], 2.1), 'eng': C(WH('#eeeeee', '#1565c0'), ['المهندسة', 'مريم'], 1.2)},
   bgkw=[(['الفضا', 'القمر', 'المتحف', 'المركز'], 'space'), (['الصبح', 'المدرسة'], 'room')]),
 230: dict(ep=218, bg='room', prop='🖍️', pkw=['الرسمة', 'رسمت', 'الألوان', 'رسمة'], hero='malak', cast={
   'malak': C(G('#29b6f6'), ['ملك'], .4), 'salma': C(G('#ff7043', bow='#7e57c2'), ['سلمى'], 1.1),
   'mama': C(WH('#f8bbd0', '#3949ab'), ['ماما'], 2.1)}, bgkw=[(['المدرسة', 'الفصل', 'المسابقة'], 'school')], block=['beach']),
 231: dict(ep=219, bg='room', prop='🧮', pkw=['العدّاد', 'الخرز', 'عدّاد'], hero='malik', cast={
   'malik': C(K('#ffa726'), ['مالك'], .3), 'jeddo': C(M('#5d4037', hair='#eeeeee'), ['جدّو', 'جدو', 'عبدالكريم'], 1.5),
   'mama': C(WH('#ce93d8', '#00897b'), ['ماما'], 2.1)}, bgkw=[(['المدرسة', 'الفصل'], 'school')], block=['market']),
 232: dict(ep=220, bg='room', prop='🍪', pkw=['المعمول', 'معمول', 'الطبق'], hero='hana', cast={
   'hana': C(G('#ec407a'), ['هنا'], .4), 'mama': C(WH('#ffcc80', '#3949ab'), ['ماما'], 2.1),
   'soad': C(WH('#a5d6a7', '#6d4c41'), ['سعاد', 'طنط'], 1.3), 'rahaf': C(G('#7e57c2', bow='#ffd54f'), ['رهف'], .9)},
   bgkw=[(['المطبخ', 'العجين'], 'kitchen')]),
 233: dict(ep=221, bg='room', prop='🏮', pkw=['الفانوس', 'فوانيس', 'الزينة', 'البلالين'], hero='yahya', cast={
   'yahya': C(K('#43a047'), ['يحيى'], .3), 'mama': C(WH('#ce93d8', '#00897b'), ['ماما'], 2.1),
   'baba': C(M('#37474f'), ['بابا'], 1.7), 'rana': C(G('#fdd835', bow='#e53935'), ['رنا'], .9)}, bgkw=[]),
}
