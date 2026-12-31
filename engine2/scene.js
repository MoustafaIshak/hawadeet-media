// ===== spec renderer with movement (rebuilt Dec 2026) =====
// SPEC = {cast:{id:{t,o,name}}, hero, prop, scenes:[{dur,bg,chars:[[id,x]],enter:[ids],beats:[...] }]}
const FLOOR = 885;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// ---------- backgrounds ----------
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-150" width="24" height="150" fill="#8d6e63" stroke="${OL}" stroke-width="4"/><circle cy="-170" r="62" fill="#66bb6a" stroke="${OL}" stroke-width="4"/></g>`;
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0 Q-20 -150 10 -300 L24 -300 Q-4 -150 10 0Z" fill="#8d6e63" stroke="${OL}" stroke-width="4"/>${[-150, -110, -60, -20, 30].map(a => `<path d="M16 -300 q${Math.cos(a * Math.PI / 180) * 70} ${Math.sin(a * Math.PI / 180) * 50 - 30} ${Math.cos(a * Math.PI / 180) * 140} ${Math.sin(a * Math.PI / 180) * 90}" stroke="#43a047" stroke-width="18" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
const building = (x, y, w, h, c) => { let o = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}" stroke="${OL}" stroke-width="4"/>`; for (let r = 0; r < Math.floor((h - 30) / 60); r++) for (let k = 0; k < Math.floor((w - 20) / 45); k++) o += `<rect x="${x + 16 + k * 45}" y="${y - h + 22 + r * 60}" width="26" height="32" fill="#e3f2fd" stroke="${OL}" stroke-width="3"/>`; return o; };
const wave = (y, t, c = '#fff') => `<path d="M-400 ${y} ${[...Array(40)].map((_, i) => `q30 ${i % 2 ? 10 : -10} 60 0`).join(' ')}" transform="translate(${(t * 20) % 120} 0)" stroke="${c}" stroke-width="4" fill="none" opacity=".7"/>`;
const SKY = t => skyB() + sunF(1380, 150, t) + `<g transform="translate(${(t * 12) % 2000 - 200} 0)">${cloudO(300, 120, .9)}</g>` + cloudO(900, 90, .7);
const cosy = (t, night = false) => {
  const c = night ? ['#5b4f7d', '#7e57c2', '#453a63'] : ['#ffe3c2', '#4db6ac', '#ffcc80'];
  let o = roomO(night ? undefined : '#fff3e0', night ? undefined : '#d7b899', night);
  o += `<path d="M-400 640 H2000" stroke="${night ? '#6b5f92' : '#ffe0b2'}" stroke-width="70" opacity=".6"/>`;
  o += `<g transform="translate(0 110)" stroke="${OL}" stroke-width="5"><rect x="640" y="170" width="150" height="120" rx="6" fill="#fff"/><path d="M650 280 L690 220 L720 255 L745 230 L780 280Z" fill="#81c784" stroke-width="3"/><circle cx="755" cy="200" r="12" fill="#fdd835" stroke-width="3"/><rect x="835" y="205" width="100" height="125" rx="6" fill="#fff"/></g>${heart(885, 367, .55)}`;
  o += `<g stroke="${OL}" stroke-width="5"><rect x="70" y="520" width="430" height="150" rx="34" fill="${c[1]}"/><rect x="40" y="590" width="490" height="130" rx="30" fill="${c[1]}"/><rect x="95" y="610" width="185" height="70" rx="20" fill="#fff" fill-opacity=".25"/><rect x="290" y="610" width="185" height="70" rx="20" fill="#fff" fill-opacity=".25"/><rect x="70" y="715" width="22" height="42" fill="#6d4c41"/><rect x="478" y="715" width="22" height="42" fill="#6d4c41"/><rect x="110" y="555" width="80" height="74" rx="16" fill="#ff8a65" transform="rotate(-10 150 590)"/></g>`;
  o += `<g transform="translate(1500 752)" stroke="${OL}" stroke-width="5"><path d="M-34 0 L-26 -70 H26 L34 0Z" fill="#ef6c00"/>${[-50, -20, 12, 44].map((a, i) => `<path d="M0 -70 Q${a} -150 ${a * 1.5 + Math.sin(t * 1.3 + i) * 5} -215 Q${a * .4 + 18} -150 0 -70Z" fill="#43a047"/>`).join('')}</g>`;
  o += `<ellipse cx="800" cy="858" rx="620" ry="62" fill="${night ? '#6a4c93' : '#ef9a9a'}" stroke="${OL}" stroke-width="4"/><ellipse cx="800" cy="858" rx="530" ry="46" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="26 18" opacity=".8"/>`;
  if (!night) o += `<path d="M1160 390 L1420 390 L1180 900 L720 900Z" fill="#fff8d6" opacity=".28"/>`;
  return o;
};
const bird = (x, y, t, s = 1) => { const f = Math.sin(t * 9 + x) * 14; return `<path transform="translate(${x} ${y}) scale(${s})" d="M-30 ${-f} Q-14 -12 0 0 Q14 -12 30 ${-f}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`; };
const butterfly = (x, y, t, c) => { const k = .35 + Math.abs(Math.sin(t * 9)) * .65; return `<g transform="translate(${x} ${y}) scale(${k} 1)"><ellipse cx="-13" cy="-6" rx="13" ry="16" fill="${c}" stroke="${OL}" stroke-width="3"/><ellipse cx="13" cy="-6" rx="13" ry="16" fill="${c}" stroke="${OL}" stroke-width="3"/></g><rect x="${x - 2}" y="${y - 18}" width="4" height="26" rx="2" fill="${OL}"/>`; };
const car = (x, c) => `<g transform="translate(${x} 800)" stroke="${OL}" stroke-width="5"><path d="M-95 -18 V-52 H-60 L-36 -88 H40 L64 -52 H95 V-18Z" fill="${c}" stroke-linejoin="round"/><path d="M-46 -54 L-28 -78 H0 V-54Z M10 -54 V-78 H34 L50 -54Z" fill="#b3e5fc" stroke-width="3"/><circle cx="-52" cy="-16" r="19" fill="#37474f"/><circle cx="52" cy="-16" r="19" fill="#37474f"/></g>`;
// living details, by place
const LIFE = {
  sky: t => bird(((t * 70 + 200) % 2100) - 200, 150 + Math.sin(t) * 20, t) + bird(((t * 70 + 110) % 2100) - 200, 190 + Math.sin(t + 1) * 20, t + .4, .8),
  park: t => LIFE.sky(t) + butterfly(480 + Math.sin(t * .7) * 220, 520 + Math.sin(t * 1.9) * 60, t, '#ff80ab') + butterfly(1120 + Math.sin(t * .6 + 2) * 180, 480 + Math.sin(t * 1.6 + 1) * 70, t + .3, '#ffd54f') + [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${100 + i * 235}" cy="${800 + (i % 3) * 26}" r="9" fill="${['#fff', '#ffeb3b', '#f48fb1'][i % 3]}" stroke="${OL}" stroke-width="3"/>`).join(''),
  city: t => LIFE.sky(t) + car(((t * 150) % 2300) - 300, '#ef5350') + car(((t * 110 + 1200) % 2500) - 300, '#fdd835'),
  beach: t => LIFE.sky(t), sea: t => LIFE.sky(t), mosque: t => LIFE.sky(t), market: t => LIFE.sky(t),
  room: t => [...Array(9)].map((_, i) => `<circle cx="${820 + (i * 71) % 520 + Math.sin(t * .5 + i) * 26}" cy="${420 + ((i * 97 + t * 9) % 420)}" r="${2 + i % 3}" fill="#fff" opacity=".7"/>`).join(''),
  kitchen: t => [0, 1, 2].map(i => { const k = (t * .45 + i / 3) % 1; return `<circle cx="${330 + Math.sin(k * 6 + i) * 14}" cy="${440 - k * 130}" r="${14 + k * 20}" fill="#fff" opacity="${.65 * (1 - k)}"/>`; }).join('') + `<g stroke="${OL}" stroke-width="5"><rect x="275" y="440" width="110" height="60" rx="10" fill="#e53935"/><rect x="262" y="430" width="136" height="16" rx="8" fill="#b71c1c"/></g>`,
};
const BG = {
  room: t => cosy(t),
  night: t => cosy(t, true),
  kitchen: t => roomO('#fffde7', '#d7ccc8') + `<rect x="80" y="520" width="520" height="230" fill="#ffcc80" stroke="${OL}" stroke-width="5"/><rect x="60" y="500" width="560" height="30" fill="#bcaaa4" stroke="${OL}" stroke-width="5"/>${[0, 1, 2].map(i => `<rect x="${110 + i * 165}" y="560" width="130" height="160" rx="6" fill="#ffe0b2" stroke="${OL}" stroke-width="4"/><circle cx="${225 + i * 165}" cy="640" r="7" fill="${OL}"/>`).join('')}<rect x="120" y="230" width="420" height="26" fill="#a1887f" stroke="${OL}" stroke-width="4"/><circle cx="200" cy="205" r="26" fill="#ef5350" stroke="${OL}" stroke-width="4"/><rect x="300" y="170" width="60" height="60" rx="8" fill="#4fc3f7" stroke="${OL}" stroke-width="4"/><circle cx="450" cy="205" r="26" fill="#ffca28" stroke="${OL}" stroke-width="4"/>`,
  school: t => classO(t) + `<g opacity=".9">${tx(560, 390, 'أ  ب  ت', 60, '#fff')}${tx(810, 390, '٣ + ٢ = ٥', 54, '#fff59d')}</g>` + [0,1,2,3,4,5,6].map(i => `<path d="M${40 + i * 40} 60 l40 0 l-20 38Z" fill="${['#e53935','#fdd835','#43a047','#1e88e5'][i % 4]}" stroke="${OL}" stroke-width="3"/>`).join('') + desk(1250, 840, .9) + desk(380, 860, .8),
  park: t => SKY(t) + hills(700) + tree(260, 690, 1) + tree(1350, 700, 1.1) + `<rect x="-400" y="760" width="2400" height="400" fill="#9ccc65" stroke="${OL}" stroke-width="4"/>`,
  city: t => SKY(t) + [[-40, 150, 420, '#c5cae9'], [130, 120, 300, '#ffe0b2'], [270, 160, 480, '#f8bbd0'], [450, 140, 360, '#b2dfdb'], [610, 170, 430, '#d1c4e9'], [800, 130, 320, '#fff9c4'], [950, 160, 470, '#ffccbc'], [1130, 140, 380, '#c8e6c9'], [1290, 160, 440, '#bbdefb'], [1470, 150, 350, '#ffe0b2']].map(([x, w, h, c]) => building(x, 760, w, h, c)).join('') + `<rect x="-400" y="760" width="2400" height="400" fill="#bdbdbd" stroke="${OL}" stroke-width="4"/><path d="M-400 830 H2000" stroke="#fff" stroke-width="6" stroke-dasharray="50 40"/>`,
  beach: t => SKY(t) + `<rect x="-400" y="520" width="2400" height="300" fill="#29b6f6" stroke="${OL}" stroke-width="4"/>` + wave(570, t) + wave(640, t + 2) + `<path d="M-400 740 Q400 700 800 735 T2000 730 L2000 1200 L-400 1200Z" fill="#ffe082" stroke="${OL}" stroke-width="4"/>` + palm(1450, 780, 1),
  sea: t => SKY(t) + `<rect x="-400" y="480" width="2400" height="300" fill="#29b6f6" stroke="${OL}" stroke-width="4"/>` + wave(540, t) + wave(610, t + 2) + `<g transform="translate(${1150 - t * 6} 525)"><path d="M-150 0 L150 0 L120 40 L-120 40Z" fill="#eceff1" stroke="${OL}" stroke-width="4"/><rect x="-90" y="-40" width="180" height="40" fill="#fff" stroke="${OL}" stroke-width="4"/>${[0,1,2,3].map(k => `<rect x="${-75 + k * 42}" y="-30" width="24" height="18" fill="#81d4fa" stroke="${OL}" stroke-width="2"/>`).join("")}<rect x="20" y="-75" width="26" height="35" fill="#e53935" stroke="${OL}" stroke-width="3"/></g><rect x="-400" y="700" width="2400" height="500" fill="#b0bec5" stroke="${OL}" stroke-width="5"/><g>${[...Array(18)].map((_, i) => `<rect x="${-100 + i * 110}" y="600" width="12" height="100" fill="#eceff1" stroke="${OL}" stroke-width="3"/>`).join('')}<rect x="-400" y="590" width="2400" height="16" rx="8" fill="#eceff1" stroke="${OL}" stroke-width="4"/></g>`,
  pitch: t => pitch() + `<rect x="-400" y="380" width="2400" height="180" fill="#90a4ae" stroke="${OL}" stroke-width="4"/>${[...Array(40)].map((_, i) => `<circle cx="${-60 + (i % 20) * 90}" cy="${420 + Math.floor(i / 20) * 70 + Math.sin(t * 6 + i) * 4}" r="22" fill="${['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc'][i % 5]}" stroke="${OL}" stroke-width="3"/>`).join('')}`,
  market: t => SKY(t) + [0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${-40 + i * 290} 0)"><rect x="0" y="420" width="250" height="340" fill="#d7a86e" stroke="${OL}" stroke-width="4"/><path d="M-10 420 h270 v-60 h-270Z" fill="${['#e53935', '#1e88e5', '#43a047', '#8e24aa', '#fb8c00', '#00897b'][i]}" stroke="${OL}" stroke-width="4"/>${[0, 1, 2, 3, 4].map(k => `<path d="M${-10 + k * 54} 360 v60" stroke="#fff" stroke-width="10" opacity=".6"/>`).join('')}<rect x="25" y="520" width="200" height="30" fill="#8d6e63" stroke="${OL}" stroke-width="3"/>${[0, 1, 2, 3].map(k => `<circle cx="${50 + k * 50}" cy="505" r="16" fill="${['#ff7043', '#ffca28', '#8bc34a', '#ec407a'][(k + i) % 4]}" stroke="${OL}" stroke-width="3"/>`).join('')}</g>`).join('') + `<rect x="-400" y="760" width="2400" height="400" fill="#e0c9a6" stroke="${OL}" stroke-width="4"/>`,
  mosque: t => SKY(t) + `<g transform="translate(1180 760)"><rect x="-200" y="-260" width="400" height="260" fill="#fff8e1" stroke="${OL}" stroke-width="5"/><path d="M-120 -260 Q0 -420 120 -260Z" fill="#4db6ac" stroke="${OL}" stroke-width="5"/><rect x="250" y="-460" width="60" height="460" fill="#fff8e1" stroke="${OL}" stroke-width="5"/><path d="M240 -460 L280 -540 L320 -460Z" fill="#4db6ac" stroke="${OL}" stroke-width="5"/><path d="M-40 0 v-120 q40 -50 80 0 v120Z" fill="#8d6e63" stroke="${OL}" stroke-width="4"/></g>` + `<rect x="-400" y="760" width="2400" height="400" fill="#d7ccc8" stroke="${OL}" stroke-width="4"/>`,
  space: t => `<rect x="-400" y="-300" width="2400" height="1500" fill="#1a1046"/><ellipse cx="800" cy="420" rx="900" ry="210" fill="#4a2f8a" opacity=".45"/>` + stars(t) + [...Array(26)].map((_, i) => `<circle cx="${(i * 173) % 1600}" cy="${180 + (i * 97) % 480}" r="${2.5 + i % 3 + Math.sin(t * 3 + i)}" fill="#fff"/>`).join('')
    + `<g stroke="${OL}" stroke-width="5"><circle cx="1180" cy="330" r="95" fill="#fff9c4"/><circle cx="1150" cy="300" r="17" fill="#f0e68c"/><circle cx="1215" cy="360" r="12" fill="#f0e68c"/><circle cx="1140" cy="375" r="9" fill="#f0e68c"/></g>`
    + `<g transform="translate(420 ${360 + Math.sin(t) * 10})" stroke="${OL}" stroke-width="5"><circle r="62" fill="#ff8a65"/><path d="M-58 -18 Q0 6 60 -14 M-60 14 Q0 38 56 24" fill="none" stroke="#e64a19" stroke-width="8"/><ellipse rx="108" ry="22" fill="none" stroke="#ffcc80" stroke-width="12" transform="rotate(-14)"/></g>`
    + `<g transform="translate(${((t * 38) % 1900) - 150} ${470 - t * 3}) rotate(68)" stroke="${OL}" stroke-width="5"><path d="M-20 30 L-38 58 L-16 48Z M20 30 L38 58 L16 48Z" fill="#e53935"/><path d="M0 -62 Q30 -20 20 48 H-20 Q-30 -20 0 -62Z" fill="#fff"/><circle cy="-10" r="10" fill="#4fc3f7"/><path d="M-12 50 L0 ${82 + Math.sin(t * 30) * 9} L12 50Z" fill="#ffb300"/></g>`
    + `<rect x="-400" y="740" width="2400" height="500" fill="#5e4b8b" stroke="${OL}" stroke-width="5"/><path d="M-400 800 H2000" stroke="#7e6bb0" stroke-width="10"/>`,
};

// ---------- characters ----------
function drawChar(c, x, y, o) {
  const s = c.t === 'kid' ? 1.05 : (c.o.old ? 1.02 : 1.1);
  const f = c.t === 'woman' ? womanC : c.t === 'man' ? manC : kidC;
  let g = f(x, y, s, o);
  if (c.o.old) { const hy = (c.t === 'man' ? -238 : -232) + 4, e = 17; g += `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#e3f2fd" fill-opacity=".12" stroke="${OL}" stroke-width="4"><circle cx="${-e - 1}" cy="${hy}" r="17"/><circle cx="${e + 1}" cy="${hy}" r="17"/><path d="M-3 ${hy} h6"/></g><path d="M-40 ${hy + 24} q6 5 12 1 M28 ${hy + 25} q6 4 12 -1" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".55"/><path d="M-96 0 V-120 q0 -22 20 -20" stroke="#6d4c41" stroke-width="10" fill="none" stroke-linecap="round"/></g>`; }
  return g;
}
let headY = c => c.t === 'kid' ? FLOOR - 290 : FLOOR - (c.o.old ? 335 : 360);
const PROPS = {
  shoe: (c, w) => `<g transform="scale(1.15)" stroke="${OL}" stroke-width="4" stroke-linejoin="round"><path d="M-38 -26 Q-22 -20 -8 -28 Q2 -4 34 2 Q44 6 42 20 H-40 Q-44 -4 -38 -26Z" fill="${c}"/><rect x="-42" y="18" width="86" height="11" rx="5" fill="${w}"/><g transform="translate(-14 0)" fill="${c === '#ffffff' ? '#ff5fa2' : '#a1746a'}" stroke-width="2.5"><ellipse cx="-7" cy="-4" rx="8" ry="9"/><ellipse cx="7" cy="-4" rx="8" ry="9"/><path d="M0 -12 V8"/></g></g>`,
  shoe_clean: () => PROPS.shoe('#ffffff', '#f8bbd0'), shoe_dirty: () => PROPS.shoe('#8d5a34', '#6d4422') + `<g fill="#5d3a1a"><circle cx="16" cy="6" r="5"/><circle cx="-30" cy="10" r="4"/><circle cx="28" cy="-10" r="4"/></g>`,
};
const propSvg = (e, sz = 70) => PROPS[e] ? PROPS[e]() : `<text x="0" y="${sz * .35}" font-size="${sz}" text-anchor="middle" font-family="Noto Color Emoji">${e}</text>`;
const GAP = 225;

// where a character stands and what it is doing at time t (pure function, so it can be sampled for smoothing)
function charState(sc, ch, t) {
  const [id, bx, opt] = ch, beats = sc.beats || [];
  const at = (opt && opt.at != null) ? opt.at : (sc.enter || []).includes(id) ? .15 : null;
  if (at != null && t < at) return null;
  const others = sc.chars.filter(q => q[0] !== id).map(q => q[1]);
  const right = Math.min(1500, ...others.filter(v => v > bx).map(v => v - GAP)), left = Math.max(100, ...others.filter(v => v < bx).map(v => v + GAP));
  const st = { x: bx, walk: false, run: false, dir: 0, f: {} };
  if (at != null) { const from = bx <= 800 ? -180 : 1780, k = prog(t, at, 1.5); st.x = lerp(from, bx, easeOut(k)); if (k < .96) { st.walk = true; st.dir = Math.sign(bx - from); } }
  let off = 0;
  for (const b of beats) {
    const a = b.act && b.act[id]; if (!a || t < b.t0) continue;
    if (a === 'run' || a === 'walk') {
      const want = off === 0 ? ((b.dx && b.dx[id]) || (bx < 800 ? 260 : -260)) : -off;   // second run comes back
      const to = clamp(bx + off + want, left, right) - bx, k = prog(t, b.t0 + .15, a === 'run' ? 1 : 1.6);
      const nx = lerp(off, to, ease(k)); if (k > 0 && k < 1 && Math.abs(to - off) > 20) { st[a] = true; st.dir = Math.sign(to - off); } off = nx;
      if (k > 0 && k < 1 && Math.abs(to - off) <= 20) st.f.bounce = true;
    } else if (t < b.t1) st.f[a === 'jump' ? 'bounce' : a] = true;
  }
  const sp = beats.find(b => b.who === id && b.text && t >= b.t0 && t < b.t1);
  if (sp) st.f.gest = true;
  if (beats.some(b => b.hold === id && t >= b.t0 + .3)) st.f.hold = true;
  st.x = at != null && t < at + 1.5 ? st.x + off : bx + off;
  return st;
}
const flagsAt = st => Object.assign({ walk: st.walk, run: st.run }, st.f);
const envAt = (sc, t) => { const e = sc.env; if (!e) return null; return e[Math.min(e.length - 1, Math.max(0, Math.round(t * 25)))]; };

// camera: leans in on whoever is talking, opens up for narration
function camAt(sc, t) {
  let X = 0, Z = 0; const N = 12;
  for (let i = 0; i < N; i++) {
    const tt = Math.max(0, t - i * .085), b = (sc.beats || []).find(q => tt >= q.t0 && tt < q.t1);
    const ch = b && b.who && sc.chars.find(q => q[0] === b.who), st = ch && charState(sc, ch, tt);
    if (st && !st.walk) { X += lerp(800, st.x, .62); Z += sc.chars.length > 4 ? 1.02 : sc.chars.length > 3 ? 1.22 : sc.chars.length > 2 ? 1.34 : 1.5; } else { X += 800; Z += (sc.chars.length > 4 ? 1 : 1.2) + .07 * clamp(tt / sc.dur); }
  }
  X /= N; Z /= N;
  const w = 1600 / Z, h = 900 / Z; let vx = clamp(X - w / 2, 0, 1600 - w), vy = (900 - h) * .97;
  for (const b of sc.beats || []) if (b.shake != null) { const k = prog(t, b.shake, .5); if (k > 0 && k < 1) { vx = clamp(vx + Math.sin(t * 60) * 12 * (1 - k), 0, 1600 - w); vy += Math.cos(t * 53) * 8 * (1 - k); } }
  return { vx, vy: clamp(vy, 0, 900 - h), w, h, z: Z };
}

// speech bubble in screen space; long lines wrap onto two
function talkBubble(sx, sy, s) {
  const size = 36, words = s.split(' '); let lines = [s];
  if (s.length > 30) { let a = '', i = 0; while (i < words.length && (a + ' ' + words[i]).trim().length <= s.length / 2 + 3) a = (a + ' ' + words[i++]).trim(); lines = [a, words.slice(i).join(' ')].filter(Boolean); }
  const w = Math.max(210, Math.max(...lines.map(l => l.length)) * 17.5 + 90), h = 40 + lines.length * 52;
  const bx = clamp(sx - w / 2, 145, 1570 - w), by = Math.max(96, sy - h - 34), tX = clamp((sx - bx) / w, .1, .9), tx0 = bx + w * tX;
  const tail = `M${tx0 - 22} ${by + h - 3} L${clamp(sx, tx0 - 20, tx0 + 20)} ${by + h + 34} L${tx0 + 22} ${by + h - 3}Z`;
  return `<rect x="${bx + 6}" y="${by + 9}" width="${w}" height="${h}" rx="38" fill="#000" opacity=".14"/><path d="${tail}" fill="#fff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="38" fill="#fff" stroke="${OL}" stroke-width="5"/><path d="${tail}" fill="#fff"/>` + lines.map((l, i) => tx(bx + w / 2, by + 58 + i * 52, l, size, OL)).join('');
}

// ---------- one scene ----------
function sceneBody(sc, t) {
  const cast = SPEC.cast, beats = sc.beats || [], cam = camAt(sc, t);
  let out = (BG[sc.bg] || BG.room)(t) + (LIFE[sc.bg] ? LIFE[sc.bg](t) : '') + (sc.mud ? `<ellipse cx="800" cy="872" rx="330" ry="30" fill="#6d4422" stroke="${OL}" stroke-width="4"/>` + [0, 1, 2, 3, 4, 5].map(i => { const k = (t * 1.9 + i * .17) % 1; return `<circle cx="${800 + (i - 2.5) * (30 + k * 70)}" cy="${860 - Math.sin(k * Math.PI) * 110}" r="${9 - k * 4}" fill="#8d5a34" stroke="${OL}" stroke-width="2"/>`; }).join('') : ''), over = '';
  const cur = beats.filter(b => t >= b.t0 && t < b.t1), talker = cur.find(b => b.who && b.text);
  const S = {}; for (const ch of sc.chars) if (cast[ch[0]]) { const st = charState(sc, ch, t); if (st) S[ch[0]] = st; }
  out += '<!--Z-->';
  const order = sc.chars.filter(q => S[q[0]]).sort((a, b) => (S[b[0]].walk ? 1 : 0) - (S[a[0]].walk ? 1 : 0));
  for (const ch of order) {
    const id = ch[0], c = cast[id], st = S[id], o = Object.assign({}, c.o, flagsAt(st));
    let mood = 'smile', mt = -9;
    for (const b of beats) if (t >= b.t0 && b.mood && b.mood[id]) { mood = b.mood[id]; mt = b.t0; }
    // arms ease between poses
    const A = [0, 0]; let n = 0;
    for (let i = 0; i < 6; i++) { const q = charState(sc, ch, t - i * .05); if (!q) continue; const f = Object.assign({}, c.o, flagsAt(q)); A[0] += armRaw(f, -1, t); A[1] += armRaw(f, 1, t); n++; }
    o._arm = [A[0] / n, A[1] / n];
    // eyes follow the action
    let lx = 0, ly = 0;
    if (st.dir) lx = st.dir * 6;
    else if (talker && talker.who !== id && S[talker.who]) { lx = Math.sign(S[talker.who].x - st.x) * 6; ly = c.t === 'kid' && cast[talker.who].t !== 'kid' ? -4 : cast[talker.who].t === 'kid' && c.t !== 'kid' ? 4 : 0; }
    else if (talker && talker.who === id) { const near = order.filter(q => q[0] !== id).sort((a, b) => Math.abs(S[a[0]].x - st.x) - Math.abs(S[b[0]].x - st.x))[0]; if (near && Math.sin(t * .9) > -.4) lx = Math.sign(S[near[0]].x - st.x) * 5; }
    else lx = Math.sin(t * .7 + (c.o.ph || 0) * 3) * 4;
    if (mood === 'sad') ly = 4;
    const speaking = talker && talker.who === id, env = envAt(sc, t);
    if (speaking && env == null) o.talk = speak(t, talker.t0 + .2, talker.t1 - .3);
    ACTX = { lx, ly, mouth: speaking ? env : null };
    if (st.f.hold && !st.f.up && !st.f.hug) { const hb = beats.find(b => b.hold === id); o.holdSvg = propSvg((hb && hb.prop) || SPEC.prop, 62); }
    o.mood = mood; o.t = t;
    // body language: lean into walks, squash on mood change, nod while listening, bob while talking
    const mv = st.walk || st.run, lean = mv ? st.dir * (st.run ? 9 : 4) : speaking ? Math.sin(t * 3.1) * 2.2 : mood === 'sad' ? 2 : Math.sin(t * 1.1 + (c.o.ph || 0)) * .9;
    const kk = prog(t, mt, .45), sq = kk < 1 && mt > 0 ? Math.sin(kk * Math.PI * 2) * .06 * (1 - kk) : 0;
    const hop = mv && c.t !== 'kid' ? -Math.abs(Math.sin(t * 8)) * 9 : 0;
    const br = mv ? 0 : Math.sin(t * 2.2 + (c.o.ph || 0)) * .008, nod = !speaking && talker && !mv ? Math.max(0, Math.sin(t * 2.6 + (c.o.ph || 0) * 4)) * 3 : 0;
    const talkS = speaking && env != null ? env * .018 : 0;
    out += `<g transform="translate(${st.x} ${FLOOR + hop + nod}) rotate(${lean}) scale(${1 + sq - br} ${1 - sq + br + talkS}) translate(${-st.x} ${-FLOOR})">${drawChar(c, st.x, FLOOR, o)}</g>`;
    ACTX = null;
    if (mv) for (let i = 0; i < 3; i++) { const k = (t * 2.4 + i / 3) % 1; out += `<circle cx="${st.x - st.dir * (40 + k * 60)}" cy="${FLOOR - 8 - k * 22}" r="${(st.run ? 13 : 7) * (1 - k) + 2}" fill="#fff" opacity="${.7 * (1 - k)}"/>`; }
    for (const b of cur) {
      const fx = b.fx && b.fx[id]; if (!fx) continue; const hy = headY(c), x = st.x;
      if (fx === 'hearts') out += hearts(t, b.t0, x, hy - 40);
      if (fx === 'tears') out += tear(x - 26, hy + 70, t) + tear(x + 26, hy + 70, t + .6);
      if (fx === 'q') out += qmark(x + 78, hy - 10 + bobY(t, 6));
      if (fx === 'angry') out += angryMark(x + 72, hy + 6);
      if (fx === 'sparkles') out += sparkles(t, x, hy + 60, 130, 6);
      if (fx === 'zzz') out += zzz(t, x + 60, hy);
    }
  }
  for (const b of beats) {
    if (!b.text) continue;
    if (b.who && S[b.who]) { const sx = (S[b.who].x - cam.vx) * cam.z, sy = (headY(cast[b.who]) - cam.vy) * cam.z; over += pop(t, b.t0, sx, sy, talkBubble(sx, sy, b.text), b.t1 - .12); }
    else if (b.pill) over += pop(t, b.t0, 800, 40, `<g>${pillTop(b.text, b.color)}</g>`, b.t1 - .12);
  }
  return [out, over, cam];
}
const pillTop = (s, color = '#5e35b1') => { const size = 36, w = Math.min(1290, s.length * size * .5 + 100); return `<g><rect x="${804 - w / 2}" y="22" width="${w}" height="62" rx="31" fill="#000" opacity=".14"/><rect x="${800 - w / 2}" y="16" width="${w}" height="62" rx="31" fill="${color}" stroke="${OL}" stroke-width="4"/>${tx(800, 59, s, size, '#fff')}</g>`; };

function render(i, t) {
  const sc = SPEC.scenes[i], [main, over, cam] = sceneBody(sc, t);
  const ir = sc.iris ? lerp(0, 1100, easeOut(prog(t, 0, .9))) : 2000;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1920" height="1080" style="display:block;background:#2a1540">
   <defs><clipPath id="iris"><circle cx="800" cy="450" r="${ir}"/></clipPath><radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#2a1540" stop-opacity="0"/><stop offset="1" stop-color="#2a1540" stop-opacity=".26"/></radialGradient></defs>
   <g ${ir < 1000 ? 'clip-path="url(#iris)"' : ''}><svg x="0" y="0" width="1600" height="900" viewBox="${cam.vx} ${cam.vy} ${cam.w} ${cam.h}" preserveAspectRatio="xMidYMid slice">${main}</svg><rect width="1600" height="900" fill="url(#vg)"/>${over}
   <image href="${LOGO}" x="25" y="25" width="100" height="100"/></g></svg>`;
}
window.draw = (i, t) => { document.getElementById('st').innerHTML = render(i, t); };
