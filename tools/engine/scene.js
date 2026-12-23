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
const BG = {
  room: t => roomO(),
  night: t => roomO('#fff3e0', '#d7ccc8', true),
  kitchen: t => roomO('#fffde7', '#d7ccc8') + `<rect x="80" y="520" width="520" height="230" fill="#ffcc80" stroke="${OL}" stroke-width="5"/><rect x="60" y="500" width="560" height="30" fill="#bcaaa4" stroke="${OL}" stroke-width="5"/>${[0, 1, 2].map(i => `<rect x="${110 + i * 165}" y="560" width="130" height="160" rx="6" fill="#ffe0b2" stroke="${OL}" stroke-width="4"/><circle cx="${225 + i * 165}" cy="640" r="7" fill="${OL}"/>`).join('')}<rect x="120" y="230" width="420" height="26" fill="#a1887f" stroke="${OL}" stroke-width="4"/><circle cx="200" cy="205" r="26" fill="#ef5350" stroke="${OL}" stroke-width="4"/><rect x="300" y="170" width="60" height="60" rx="8" fill="#4fc3f7" stroke="${OL}" stroke-width="4"/><circle cx="450" cy="205" r="26" fill="#ffca28" stroke="${OL}" stroke-width="4"/>`,
  school: t => classO(t) + desk(1250, 840, .9) + desk(380, 860, .8),
  park: t => SKY(t) + hills(700) + tree(260, 690, 1) + tree(1350, 700, 1.1) + `<rect x="-400" y="760" width="2400" height="400" fill="#9ccc65" stroke="${OL}" stroke-width="4"/>`,
  city: t => SKY(t) + [[-40, 150, 420, '#c5cae9'], [130, 120, 300, '#ffe0b2'], [270, 160, 480, '#f8bbd0'], [450, 140, 360, '#b2dfdb'], [610, 170, 430, '#d1c4e9'], [800, 130, 320, '#fff9c4'], [950, 160, 470, '#ffccbc'], [1130, 140, 380, '#c8e6c9'], [1290, 160, 440, '#bbdefb'], [1470, 150, 350, '#ffe0b2']].map(([x, w, h, c]) => building(x, 760, w, h, c)).join('') + `<rect x="-400" y="760" width="2400" height="400" fill="#bdbdbd" stroke="${OL}" stroke-width="4"/><path d="M-400 830 H2000" stroke="#fff" stroke-width="6" stroke-dasharray="50 40"/>`,
  beach: t => SKY(t) + `<rect x="-400" y="520" width="2400" height="300" fill="#29b6f6" stroke="${OL}" stroke-width="4"/>` + wave(570, t) + wave(640, t + 2) + `<path d="M-400 740 Q400 700 800 735 T2000 730 L2000 1200 L-400 1200Z" fill="#ffe082" stroke="${OL}" stroke-width="4"/>` + palm(1450, 780, 1),
  sea: t => SKY(t) + `<rect x="-400" y="480" width="2400" height="300" fill="#29b6f6" stroke="${OL}" stroke-width="4"/>` + wave(540, t) + wave(610, t + 2) + `<g transform="translate(${1150 - t * 6} 525)"><path d="M-150 0 L150 0 L120 40 L-120 40Z" fill="#eceff1" stroke="${OL}" stroke-width="4"/><rect x="-90" y="-40" width="180" height="40" fill="#fff" stroke="${OL}" stroke-width="4"/>${[0,1,2,3].map(k => `<rect x="${-75 + k * 42}" y="-30" width="24" height="18" fill="#81d4fa" stroke="${OL}" stroke-width="2"/>`).join("")}<rect x="20" y="-75" width="26" height="35" fill="#e53935" stroke="${OL}" stroke-width="3"/></g><rect x="-400" y="700" width="2400" height="500" fill="#b0bec5" stroke="${OL}" stroke-width="5"/><g>${[...Array(18)].map((_, i) => `<rect x="${-100 + i * 110}" y="600" width="12" height="100" fill="#eceff1" stroke="${OL}" stroke-width="3"/>`).join('')}<rect x="-400" y="590" width="2400" height="16" rx="8" fill="#eceff1" stroke="${OL}" stroke-width="4"/></g>`,
  pitch: t => pitch() + `<rect x="-400" y="380" width="2400" height="180" fill="#90a4ae" stroke="${OL}" stroke-width="4"/>${[...Array(40)].map((_, i) => `<circle cx="${-60 + (i % 20) * 90}" cy="${420 + Math.floor(i / 20) * 70 + Math.sin(t * 6 + i) * 4}" r="22" fill="${['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc'][i % 5]}" stroke="${OL}" stroke-width="3"/>`).join('')}`,
  market: t => SKY(t) + [0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${-40 + i * 290} 0)"><rect x="0" y="420" width="250" height="340" fill="#d7a86e" stroke="${OL}" stroke-width="4"/><path d="M-10 420 h270 v-60 h-270Z" fill="${['#e53935', '#1e88e5', '#43a047', '#8e24aa', '#fb8c00', '#00897b'][i]}" stroke="${OL}" stroke-width="4"/>${[0, 1, 2, 3, 4].map(k => `<path d="M${-10 + k * 54} 360 v60" stroke="#fff" stroke-width="10" opacity=".6"/>`).join('')}<rect x="25" y="520" width="200" height="30" fill="#8d6e63" stroke="${OL}" stroke-width="3"/>${[0, 1, 2, 3].map(k => `<circle cx="${50 + k * 50}" cy="505" r="16" fill="${['#ff7043', '#ffca28', '#8bc34a', '#ec407a'][(k + i) % 4]}" stroke="${OL}" stroke-width="3"/>`).join('')}</g>`).join('') + `<rect x="-400" y="760" width="2400" height="400" fill="#e0c9a6" stroke="${OL}" stroke-width="4"/>`,
  mosque: t => SKY(t) + `<g transform="translate(1180 760)"><rect x="-200" y="-260" width="400" height="260" fill="#fff8e1" stroke="${OL}" stroke-width="5"/><path d="M-120 -260 Q0 -420 120 -260Z" fill="#4db6ac" stroke="${OL}" stroke-width="5"/><rect x="250" y="-460" width="60" height="460" fill="#fff8e1" stroke="${OL}" stroke-width="5"/><path d="M240 -460 L280 -540 L320 -460Z" fill="#4db6ac" stroke="${OL}" stroke-width="5"/><path d="M-40 0 v-120 q40 -50 80 0 v120Z" fill="#8d6e63" stroke="${OL}" stroke-width="4"/></g>` + `<rect x="-400" y="760" width="2400" height="400" fill="#d7ccc8" stroke="${OL}" stroke-width="4"/>`,
  space: t => `<rect x="-400" y="-300" width="2400" height="1500" fill="#1a1046"/>` + stars(t) + `<circle cx="1300" cy="200" r="90" fill="#fff9c4" stroke="${OL}" stroke-width="4"/><circle cx="1270" cy="180" r="16" fill="#f0e68c"/><circle cx="1330" cy="230" r="11" fill="#f0e68c"/>` + `<rect x="-400" y="760" width="2400" height="400" fill="#3b3156" stroke="${OL}" stroke-width="4"/>`,
};

// ---------- characters ----------
function drawChar(c, x, y, o) {
  if (c.t === 'kid') return kidC(x, y, 1.05, o);
  if (c.t === 'woman') return womanC(x, y, 1.1, o);
  if (c.t === 'man') return manC(x, y, 1.1, o);
  return kidC(x, y, 1.05, o);
}
const headY = c => c.t === 'kid' ? FLOOR - 290 : FLOOR - 360;
const propSvg = (e, sz = 70) => `<text x="0" y="${sz * .35}" font-size="${sz}" text-anchor="middle" font-family="Noto Color Emoji">${e}</text>`;

// ---------- one scene ----------
function sceneBody(sc, t) {
  const cast = SPEC.cast;
  let out = (BG[sc.bg] || BG.room)(t), over = '';
  const beats = sc.beats || [];
  const cur = beats.filter(b => t >= b.t0 && t < b.t1);
  const pos = {};
  // character positions with entrances / speaker step / runs
  for (const [id, bx, opt] of sc.chars) {
    const c = cast[id]; if (!c) continue;
    const enterAt = (opt && opt.at != null) ? opt.at : (sc.enter || []).includes(id) ? 0.15 : null;
    if (enterAt != null && t < enterAt) continue;
    let x = bx, walk = false, run = false, mood = c.mood0 || 'smile', o = Object.assign({}, c.o);
    if (enterAt != null) {
      const from = bx < 800 ? -180 : 1780, k = prog(t, enterAt, 1.6);
      x = lerp(from, bx, ease(k)); if (k < 1) walk = true;
      o.flip = from > bx;
    }
    for (const b of beats) {
      if (t < b.t0) continue;
      if (b.mood && b.mood[id]) mood = b.mood[id];
      const a = b.act && b.act[id];
      if (a === 'run' || a === 'walk') {
        const d = (b.dx && b.dx[id]) || (bx < 800 ? 260 : -260), k = prog(t, b.t0 + .2, a === 'run' ? .9 : 1.6);
        x += d * ease(k); if (k > 0 && k < 1) { if (a === 'run') run = true; else walk = true; }
      }
    }
    const say = cur.find(b => b.who === id && b.text);
    if (say) {
      const k = Math.min(prog(t, say.t0, .5), 1 - prog(t, say.t1 - .4, .4));
      x += (bx < 800 ? 1 : -1) * 90 * ease(Math.max(0, k));
      o.talk = speak(t, say.t0 + .25, say.t1 - .3);
    }
    for (const b of cur) {
      const a = b.act && b.act[id];
      if (a && !['run', 'walk'].includes(a)) o[a === 'jump' ? 'bounce' : a] = true;
    }
    if (walk) o.walk = true; if (run) o.run = true;
    const hb = beats.find(b => b.hold === id && t >= b.t0 + .3);
    if (hb) { o.holdSvg = propSvg(hb.prop || SPEC.prop, 56); o.hold = true; }
    o.mood = mood; o.t = t;
    const breath = walk || run ? 0 : Math.sin(t * 2.2 + (o.ph || 0)) * 3;
    pos[id] = x;
    out += `<g transform="translate(0 ${breath})">${drawChar(c, x, FLOOR, o)}</g>`;
    for (const b of cur) {
      const fx = b.fx && b.fx[id]; if (!fx) continue;
      const hy = headY(c);
      if (fx === 'hearts') out += hearts(t, b.t0, x, hy - 40);
      if (fx === 'tears') out += tear(x - 30, hy + 60, t) + tear(x + 30, hy + 60, t + .4);
      if (fx === 'q') out += qmark(x + 70, hy - 30 + bobY(t, 6));
      if (fx === 'angry') out += angryMark(x + 70, hy - 10);
      if (fx === 'sparkles') out += sparkles(t, x, hy + 60, 130, 6);
      if (fx === 'zzz') out += zzz(t, x + 60, hy);
    }
  }
  // floating props
  for (const b of beats) if (b.float && t >= b.t0 && t < b.t1 + 1.5) out += pop(t, b.t0 + .3, b.float[1], b.float[2], `<g transform="translate(${b.float[1]} ${b.float[2] + bobY(t, 10, 1.6)})">${propSvg(b.float[0], 90)}</g>`, b.t1 + 1.2);
  // bubbles and pills (on top)
  for (const b of beats) {
    if (!b.text) continue;
    if (b.who && pos[b.who] != null) {
      const c = cast[b.who], size = 34, w = Math.min(1000, Math.max(260, b.text.length * 19 + 90)), h = 96;
      const sx = pos[b.who] + (sc.chars.find(q => q[0] === b.who)[1] < 800 ? 90 : -90);
      let bx = clamp(sx - w / 2, 110, 1490 - w); const by = headY(c) - 170;
      const tailX = clamp((sx - bx) / w, .12, .88);
      out += pop(t, b.t0, sx, by + h, bubble(bx, by, w, h, b.text, size, tailX), b.t1);
    } else if (b.pill) {
      over += pop(t, b.t0, 800, 40, `<g>${pillTop(b.text, b.color)}</g>`, b.t1);
    }
  }
  return [out, over];
}
const pillTop = (s, color = '#5e35b1') => { const size = 32, w = Math.min(1300, s.length * size * .52 + 90); return `<g><rect x="${800 - w / 2 + 4}" y="22" width="${w}" height="${size * 1.7}" rx="${size * .85}" fill="#000" opacity=".12"/><rect x="${800 - w / 2}" y="16" width="${w}" height="${size * 1.7}" rx="${size * .85}" fill="${color}" stroke="${OL}" stroke-width="4"/>${tx(800, 16 + size * 1.15, s, size, '#fff')}</g>`; };

function render(i, t) {
  const sc = SPEC.scenes[i];
  const z = 1 + .05 * ease(clamp(t / sc.dur));
  const w = 1600 / z, h = 900 / z, cx = sc.camX || 800;
  const vb = [clamp(cx - w / 2, 0, 1600 - w), (900 - h) * .8, w, h];
  const [main, over] = sceneBody(sc, t);
  const ir = sc.iris ? lerp(0, 1100, easeOut(prog(t, 0, .9))) : 2000;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1920" height="1080" style="display:block;background:#2a1540">
   <defs><clipPath id="iris"><circle cx="800" cy="450" r="${ir}"/></clipPath></defs>
   <g clip-path="url(#iris)"><svg x="0" y="0" width="1600" height="900" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice">${main}</svg>${over}
   <image href="${LOGO}" x="25" y="25" width="100" height="100"/></g></svg>`;
}
window.draw = (i, t) => { document.getElementById('st').innerHTML = render(i, t); };
