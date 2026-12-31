// ===== حواديت حول العالم — mini animation engine (deterministic: draw(scene, t)) =====
const W = 1600, H = 900;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeIO = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const backOut = k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const prog = (t, a, d) => clamp((t - a) / d);
let RNG = 1; const rnd = () => (RNG = (RNG * 16807) % 2147483647) / 2147483647;

// ---------- animation helpers (all take scene-local t) ----------
const pop = (t, t0, cx, cy, svg, end = 1e9) => {
  if (t < t0 || t > end + .3) return '';
  let k = backOut(prog(t, t0, .45)); if (t > end) k = 1 - prog(t, end, .3);
  return `<g transform="translate(${cx} ${cy}) scale(${Math.max(0, k)}) translate(${-cx} ${-cy})">${svg}</g>`;
};
const fade = (t, t0, svg, d = .5, end = 1e9) => {
  if (t < t0) return ''; let o = prog(t, t0, d); if (t > end) o = 1 - prog(t, end, .4);
  return o <= 0 ? '' : `<g opacity="${o.toFixed(3)}">${svg}</g>`;
};
const between = (t, a, b, svg) => (t >= a && t < b) ? svg : '';
const mv = (x, y, svg) => `<g transform="translate(${x} ${y})">${svg}</g>`;
const bobY = (t, amp = 8, per = 1.2, ph = 0) => Math.sin((t / per + ph) * 2 * Math.PI) * amp;
const speak = (t, a, b) => t >= a && t < b && Math.sin(t * 22) > -.2;   // mouth flap

// ---------- text ----------
const tx = (x, y, s, size = 40, fill = '#3b2a5a', w = 800, extra = '') =>
  `<text x="${x}" y="${y}" font-family="Cairo" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="middle" direction="rtl" ${extra}>${s}</text>`;
const title = (x, y, s, size = 80, fill = '#fff', stroke = '#5b2a86') =>
  `<text x="${x}" y="${y}" font-family="Lalezar" font-size="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${size / 9}" paint-order="stroke" text-anchor="middle" direction="rtl">${s}</text>`;
function bubble(x, y, w, h, s, size = 36, tailX = .5, color = '#7e57c2', tailDown = true) {
  const tx0 = x + w * tailX;
  const tail = tailDown ? `M${tx0 - 22} ${y + h - 4} L${tx0} ${y + h + 38} L${tx0 + 22} ${y + h - 4}Z` : `M${tx0 - 22} ${y + 4} L${tx0} ${y - 38} L${tx0 + 22} ${y + 4}Z`;
  return `<g><path d="${tail}" fill="#fff" stroke="${color}" stroke-width="6"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(40, h / 2)}" fill="#fff" stroke="${color}" stroke-width="6"/>
  <path d="${tail}" fill="#fff"/>${tx(x + w / 2, y + h / 2 + size * .36, s, size, '#3b2a5a')}</g>`;
}
const say = (t, t0, t1, x, y, w, h, s, size, tailX, color, tailDown) => pop(t, t0, x + w * (tailX ?? .5), y + h, bubble(x, y, w, h, s, size, tailX, color, tailDown), t1);
const pill = (x, y, s, color = '#ff7043', size = 38) => {
  const w = s.length * size * .52 + 70;
  return `<g><rect x="${x - w / 2}" y="${y - size * .95}" width="${w}" height="${size * 1.6}" rx="${size * .8}" fill="${color}"/>${tx(x, y + size * .15, s, size, '#fff')}</g>`;
};
function thought(x, y, w, h, inner, color = '#9575cd') {
  return `<g><circle cx="${x + w * .25}" cy="${y + h + 50}" r="14" fill="#fff" stroke="${color}" stroke-width="5"/>
  <circle cx="${x + w * .18}" cy="${y + h + 85}" r="9" fill="#fff" stroke="${color}" stroke-width="5"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="60" fill="#fff" stroke="${color}" stroke-width="6"/>
  <g transform="translate(${x} ${y})">${inner}</g></g>`;
}

// ---------- effects ----------
const heart = (x, y, s = 1, c = '#ff4f7b') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C-30 -18 -58 10 0 48 C58 10 30 -18 0 12Z" fill="${c}"/>`;
const hearts = (t, t0, x, y) => { let o = ''; for (let i = 0; i < 4; i++) { const k = prog(t, t0 + i * .35, 2.2); if (k > 0 && k < 1) o += `<g opacity="${1 - k}">${heart(x + (i - 1.5) * 50 + Math.sin(k * 6 + i) * 14, y - k * 170, .7)}</g>`; } return o; };
const sparkle = (x, y, s = 1, c = '#ffd54f') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8Z" fill="${c}"/>`;
const sparkles = (t, x, y, r = 120, n = 6, c) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + t * .6, k = (Math.sin(t * 3 + i * 1.7) + 1) / 2; o += sparkle(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, .4 + .6 * k, c); } return o; };
const tear = (x, y, t) => { const k = (t * .8) % 1; return `<path transform="translate(${x} ${y + k * 60})" d="M0 0 C-8 14 -8 22 0 24 C8 22 8 14 0 0Z" fill="#64b5f6" opacity="${1 - k}"/>`; };
const qmark = (x, y) => `<text x="${x}" y="${y}" font-family="Lalezar" font-size="80" fill="#ff7043" text-anchor="middle">؟</text>`;
const angryMark = (x, y) => `<g transform="translate(${x} ${y})" stroke="#e53935" stroke-width="7" stroke-linecap="round"><path d="M-20 -6 Q-8 -8 -6 -20 M6 -20 Q8 -8 20 -6 M20 6 Q8 8 6 20 M-6 20 Q-8 8 -20 6" fill="none"/></g>`;
const zzz = (t, x, y) => { let o = ''; for (let i = 0; i < 3; i++) { const k = ((t * .5) + i / 3) % 1; o += `<text x="${x + k * 60}" y="${y - k * 90}" font-family="Lalezar" font-size="${30 + k * 20}" fill="#7e57c2" opacity="${1 - k}">z</text>`; } return o; };
function fireworks(t, cx, cy, t0 = 0) {
  let o = ''; const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ffab40'];
  for (let b = 0; b < 6; b++) {
    const st = t0 + b * .7, k = ((t - st) % 2.8) / 2.8; if (t < st) continue;
    const bx = cx + ((b * 397) % 900) - 450, by = cy + ((b * 211) % 260) - 130;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; o += `<circle cx="${bx + Math.cos(a) * k * 150}" cy="${by + Math.sin(a) * k * 150 + k * k * 40}" r="${8 * (1 - k) + 2}" fill="${cols[(b + i) % 6]}" opacity="${1 - k}"/>`; }
  }
  return o;
}

// ---------- characters ----------
function face(mood, t, talk, blinkPh = 0, skin = '#f5c99b') {
  const blink = ((t + blinkPh) % 3.7) < .13;
  const eyeY = -6;
  let eyes = blink ? `<path d="M-30 ${eyeY} h18 M12 ${eyeY} h18" stroke="#3b2a20" stroke-width="5" stroke-linecap="round"/>`
    : (mood === 'happy' ? `<path d="M-32 ${eyeY + 4} q11 -14 22 0 M10 ${eyeY + 4} q11 -14 22 0" stroke="#3b2a20" stroke-width="6" fill="none" stroke-linecap="round"/>`
      : `<circle cx="-21" cy="${eyeY}" r="8" fill="#3b2a20"/><circle cx="21" cy="${eyeY}" r="8" fill="#3b2a20"/><circle cx="-18" cy="${eyeY - 3}" r="3" fill="#fff"/><circle cx="24" cy="${eyeY - 3}" r="3" fill="#fff"/>`);
  let brows = '';
  if (mood === 'sad' || mood === 'worried') brows = `<path d="M-34 -26 L-10 -32 M10 -32 L34 -26" stroke="#3b2a20" stroke-width="5" stroke-linecap="round"/>`;
  if (mood === 'angry') brows = `<path d="M-34 -32 L-10 -24 M10 -24 L34 -32" stroke="#3b2a20" stroke-width="6" stroke-linecap="round"/>`;
  if (mood === 'o') brows = `<path d="M-32 -32 q11 -8 22 0 M10 -32 q11 -8 22 0" stroke="#3b2a20" stroke-width="4" fill="none"/>`;
  let mouth;
  if (talk) mouth = `<ellipse cx="0" cy="24" rx="13" ry="10" fill="#8d2b2b"/>`;
  else if (mood === 'happy') mouth = `<path d="M-20 16 Q0 40 20 16Z" fill="#8d2b2b"/>`;
  else if (mood === 'smile') mouth = `<path d="M-18 18 Q0 34 18 18" stroke="#8d2b2b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'sad') mouth = `<path d="M-16 30 Q0 16 16 30" stroke="#8d2b2b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'worried') mouth = `<path d="M-16 26 q8 -6 16 0 q8 6 16 0" stroke="#8d2b2b" stroke-width="5" fill="none"/>`;
  else if (mood === 'angry') mouth = `<path d="M-16 28 h32" stroke="#8d2b2b" stroke-width="6" stroke-linecap="round"/>`;
  else if (mood === 'o') mouth = `<ellipse cx="0" cy="24" rx="10" ry="13" fill="#8d2b2b"/>`;
  else mouth = `<path d="M-14 22 Q0 30 14 22" stroke="#8d2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const cheeks = `<circle cx="-36" cy="14" r="10" fill="#ff8a80" opacity=".45"/><circle cx="36" cy="14" r="10" fill="#ff8a80" opacity=".45"/>`;
  return brows + eyes + mouth + cheeks;
}
// generic person. o: {kind:'kid'|'teen'|'adult'|'man', shirt, pants, hair, girl, scarf, beard, mood, talk, t, wave, up, hold, run, walk, hat, ph}
function person(x, y, s, o) {
  const t = o.t || 0, skin = o.skin || '#f5c99b';
  const big = o.kind === 'adult' || o.kind === 'man'; const teen = o.kind === 'teen';
  const legL = big ? 120 : teen ? 105 : 85, bodyH = big ? 150 : teen ? 130 : 110, bodyW = big ? 104 : teen ? 92 : 86, headR = big ? 58 : teen ? 56 : 58;
  const hipY = -legL, shY = hipY - bodyH, headY = shY - headR + 8;
  const walk = o.walk || o.run ? Math.sin(t * (o.run ? 14 : 8)) : 0;
  const leg = (dx, a) => `<g transform="rotate(${a * 24} ${dx} ${hipY})"><rect x="${dx - 14}" y="${hipY}" width="28" height="${legL}" rx="12" fill="${o.pants || '#455a64'}"/><ellipse cx="${dx + 6}" cy="-6" rx="24" ry="13" fill="#3e2723"/></g>`;
  const armRot = (side) => {
    if (o.up) return side * 150; if (o.hug) return side * 70;
    if (o.wave && side > 0) return 140 + Math.sin(t * 9) * 22;
    if (o.hold && side > 0) return 60; if (o.point && side > 0) return 95;
    return side * 12 + (o.walk || o.run ? -side * walk * 25 : 0);
  };
  const arm = (side) => { const ax = side * (bodyW / 2 - 6); return `<g transform="rotate(${armRot(side)} ${ax} ${shY + 12})"><rect x="${ax - 12}" y="${shY + 2}" width="24" height="${bodyH * .78}" rx="11" fill="${o.sleeve || o.shirt}"/><circle cx="${ax}" cy="${shY + bodyH * .8}" r="14" fill="${skin}"/></g>`; };
  let body = o.dress ? `<path d="M${-bodyW / 2} ${shY + 10} Q0 ${shY - 6} ${bodyW / 2} ${shY + 10} L${bodyW / 2 + 22} ${-10} L${-bodyW / 2 - 22} ${-10}Z" fill="${o.dress}"/>`
    : `<rect x="${-bodyW / 2}" y="${shY}" width="${bodyW}" height="${bodyH + 8}" rx="30" fill="${o.shirt}"/>`;
  if (o.vest) body += `<path d="M${-bodyW / 2} ${shY + 18} L-14 ${shY + 18} L-10 ${hipY + 6} L${-bodyW / 2} ${hipY + 6}Z M${bodyW / 2} ${shY + 18} L14 ${shY + 18} L10 ${hipY + 6} L${bodyW / 2} ${hipY + 6}Z" fill="${o.vest}"/>`;
  if (o.apron) body += `<rect x="-34" y="${shY + 40}" width="68" height="${bodyH}" rx="12" fill="#fff" opacity=".9"/>`;
  let hairB = '', hairF = '';
  const hc = o.hair || '#3e2723';
  if (o.scarf) { hairB = `<path d="M${-headR - 12} ${headY} Q0 ${headY - headR * 1.5} ${headR + 12} ${headY} L${headR + 18} ${headY + headR + 20} Q0 ${headY + headR + 50} ${-headR - 18} ${headY + headR + 20}Z" fill="${o.scarf}"/>`; hairF = `<path d="M${-headR - 4} ${headY - 4} Q0 ${headY - headR * 1.45} ${headR + 4} ${headY - 4} Q${headR * .6} ${headY - headR * .7} 0 ${headY - headR * .78} Q${-headR * .6} ${headY - headR * .7} ${-headR - 4} ${headY - 4}Z" fill="${o.scarf}"/>`; }
  else if (o.girl) { hairB = `<path d="M${-headR - 6} ${headY} Q0 ${headY - headR * 1.4} ${headR + 6} ${headY} L${headR + 10} ${headY + headR + 30} Q${headR} ${headY + headR + 45} ${headR - 10} ${headY + headR + 20} L${-headR + 10} ${headY + headR + 20} Q${-headR} ${headY + headR + 45} ${-headR - 10} ${headY + headR + 30}Z" fill="${hc}"/>`; hairF = `<path d="M${-headR} ${headY - 6} Q${-10} ${headY - headR * 1.3} ${headR} ${headY - 10} Q${headR * .3} ${headY - headR * .55} ${-headR} ${headY - 6}Z" fill="${hc}"/>` + (o.bow ? `<g transform="translate(${headR * .55} ${headY - headR * .8})"><path d="M0 0 L-26 -16 L-26 16Z M0 0 L26 -16 L26 16Z" fill="${o.bow}"/><circle r="8" fill="${o.bow}"/></g>` : ''); }
  else if (!o.bald) { hairF = `<path d="M${-headR - 2} ${headY - 2} Q${-headR} ${headY - headR * 1.25} 0 ${headY - headR * 1.08} Q${headR} ${headY - headR * 1.25} ${headR + 2} ${headY - 2} Q${headR * .5} ${headY - headR * .62} ${-headR * .1} ${headY - headR * .7} Q${-headR * .6} ${headY - headR * .62} ${-headR - 2} ${headY - 2}Z" fill="${hc}"/>`; }
  let hat = '';
  if (o.kalpak) hat = `<g transform="translate(0 ${headY - headR * .55})"><path d="M${-headR - 8} 10 L${-headR * .55} ${-headR * 1.05} Q0 ${-headR * 1.25} ${headR * .55} ${-headR * 1.05} L${headR + 8} 10Z" fill="#fafafa" stroke="#bdbdbd" stroke-width="3"/><path d="M${-headR - 8} 10 L${headR + 8} 10 L${headR + 2} -6 L${-headR - 2} -6Z" fill="#212121"/><path d="M-20 -30 q20 -20 40 0" stroke="#212121" stroke-width="4" fill="none"/></g>`;
  let beard = o.beard ? `<path d="M${-headR + 8} ${headY + 6} Q0 ${headY + headR + 34} ${headR - 8} ${headY + 6} Q0 ${headY + headR * .7} ${-headR + 8} ${headY + 6}Z" fill="${hc}"/>` : '';
  let glasses = o.glasses ? `<g transform="translate(0 ${headY - 6})" stroke="#37474f" stroke-width="4" fill="none"><circle cx="-21" r="15"/><circle cx="21" r="15"/><path d="M-6 0h12"/></g>` : '';
  const held = o.holdSvg ? `<g transform="translate(${bodyW / 2 + 40} ${shY + 40})">${o.holdSvg}</g>` : '';
  const g = `${hairB}${leg(-18, walk)}${leg(18, -walk)}${arm(-1)}${body}${arm(1)}
   <circle cx="0" cy="${headY}" r="${headR}" fill="${skin}"/><circle cx="${-headR}" cy="${headY + 4}" r="11" fill="${skin}"/><circle cx="${headR}" cy="${headY + 4}" r="11" fill="${skin}"/>
   ${beard}<g transform="translate(0 ${headY})">${face(o.mood || 'smile', t, o.talk, o.ph || 0, skin)}</g>${glasses}${hairF}${hat}${held}`;
  const by = o.bounce ? -Math.abs(Math.sin(t * 6)) * 22 : (o.walk || o.run ? -Math.abs(walk) * 6 : 0);
  return `<g transform="translate(${x} ${y + by}) scale(${o.flip ? -s : s} ${s})">${g}</g>`;
}
// baby (sitting)
function baby(x, y, s, o = {}) {
  const t = o.t || 0, sk = '#f8d1a8';
  const arms = o.reach ? `<rect x="10" y="-112" width="22" height="60" rx="10" fill="#fff59d" transform="rotate(-70 20 -100)"/>` : `<rect x="30" y="-110" width="22" height="55" rx="10" fill="#fff59d" transform="rotate(${-20 + Math.sin(t * 5) * 18} 40 -105)"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
   <ellipse cx="0" cy="-30" rx="70" ry="34" fill="#fff59d"/><rect x="-46" y="-120" width="92" height="95" rx="40" fill="#fff59d"/>
   <rect x="-52" y="-110" width="22" height="55" rx="10" fill="#fff59d" transform="rotate(${20 - Math.sin(t * 5 + 1) * 18} -40 -105)"/>${arms}
   ${o.holdSvg ? `<g transform="translate(70 -150)">${o.holdSvg}</g>` : ''}
   <circle cx="0" cy="-168" r="56" fill="${sk}"/><path d="M-6 -224 q10 -16 18 -2" stroke="#6d4c41" stroke-width="5" fill="none"/>
   <g transform="translate(0 -166) scale(.85)">${face(o.mood || 'happy', t, o.talk, .7, sk)}</g></g>`;
}
// horse
function horse(x, y, s, t = 0, walk = false, flip = false) {
  const w = walk ? Math.sin(t * 7) : 0;
  const leg = (lx, a) => `<rect x="${lx - 10}" y="-70" width="20" height="80" rx="8" fill="#8d5524" transform="rotate(${a * 20} ${lx} -70)"/><rect x="${lx - 11}" y="2" width="22" height="12" rx="4" fill="#3e2723" transform="rotate(${a * 20} ${lx} -70)"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${leg(-70, w)}${leg(-40, -w)}${leg(50, -w)}${leg(80, w)}
   <path d="M-110 -110 Q-150 -90 -140 -30" stroke="#5d3a1a" stroke-width="18" fill="none" stroke-linecap="round"/>
   <ellipse cx="0" cy="-100" rx="115" ry="48" fill="#a0612c"/>
   <path d="M70 -120 L120 -210 L160 -200 L120 -110Z" fill="#a0612c"/>
   <ellipse cx="160" cy="-205" rx="42" ry="26" fill="#a0612c" transform="rotate(25 160 -205)"/>
   <path d="M118 -210 L128 -240 L136 -208Z" fill="#a0612c"/><circle cx="150" cy="-215" r="6" fill="#222"/>
   <path d="M75 -125 Q95 -200 122 -215" stroke="#3e2723" stroke-width="14" fill="none"/>
   <rect x="-40" y="-150" width="80" height="24" rx="8" fill="#c62828"/></g>`;
}
const sheep = (x, y, s, t = 0, ph = 0) => { const b = Math.abs(Math.sin(t * 5 + ph)) * 6; return `<g transform="translate(${x} ${y - b}) scale(${s})"><rect x="-30" y="-30" width="10" height="34" fill="#4e342e"/><rect x="18" y="-30" width="10" height="34" fill="#4e342e"/>
 <g fill="#fafafa" stroke="#e0e0e0" stroke-width="3"><circle cx="-30" cy="-55" r="26"/><circle cx="0" cy="-65" r="30"/><circle cx="30" cy="-55" r="26"/><circle cx="0" cy="-42" r="28"/></g>
 <ellipse cx="-58" cy="-62" rx="18" ry="22" fill="#5d4037"/><circle cx="-63" cy="-66" r="3.5" fill="#fff"/></g>`; };
function yurt(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-160" width="340" height="160" fill="#fafafa" stroke="#d7ccc8" stroke-width="6"/>
  <path d="M-185 -160 Q0 -300 185 -160Z" fill="#f5f5f5" stroke="#d7ccc8" stroke-width="6"/>
  <path d="M-170 -110 h340 M-170 -60 h340" stroke="#c62828" stroke-width="10"/>
  <path d="M-170 -110 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14" stroke="#1565c0" stroke-width="5" fill="none"/>
  <rect x="-40" y="-110" width="80" height="110" rx="6" fill="#ef6c00"/><path d="M-40 -110 h80" stroke="#5d4037" stroke-width="6"/><circle cx="0" cy="-225" r="20" fill="#bcaaa4"/></g>`;
}
function mountains(y = 520, snow = true, c1 = '#7986cb', c2 = '#5c6bc0') {
  const peaks = [[-50, 360], [250, 260], [520, 340], [800, 220], [1100, 320], [1350, 250], [1650, 340]];
  let o = `<path d="M-100 ${y} ` + peaks.map(([px, py], i) => `L${px} ${py} L${px + 150} ${y - 30 - (i % 2) * 40}`).join(' ') + ` L1700 ${y} Z" fill="${c1}"/>`;
  if (snow) o += peaks.map(([px, py]) => `<path d="M${px - 45} ${py + 60} L${px} ${py} L${px + 45} ${py + 60} L${px + 20} ${py + 48} L${px} ${py + 62} L${px - 18} ${py + 48}Z" fill="#fff"/>`).join('');
  o += `<path d="M-100 ${y + 20} Q200 ${y - 110} 450 ${y - 20} T900 ${y - 10} T1400 ${y - 40} T1800 ${y} L1800 ${y + 60} L-100 ${y + 60}Z" fill="${c2}"/>`;
  return o;
}
const sky = (top = '#81d4fa', bot = '#e1f5fe') => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect x="-400" y="-300" width="2400" height="1500" fill="url(#sk)"/>`;
const sun = (x, y, t) => `<g transform="translate(${x} ${y}) rotate(${t * 8})">${[...Array(10)].map((_, i) => `<rect x="-6" y="-110" width="12" height="34" rx="6" fill="#ffca28" transform="rotate(${i * 36})"/>`).join('')}<circle r="62" fill="#ffd54f"/></g>`;
const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="80" ry="40"/><ellipse cx="60" cy="-20" rx="60" ry="45"/><ellipse cx="-60" cy="-10" rx="55" ry="35"/></g>`;
const stars = (t) => { RNG = 7; let o = ''; for (let i = 0; i < 70; i++) { const x = rnd() * 1800 - 100, y = rnd() * 450 - 60, r = 2 + rnd() * 3; o += `<circle cx="${x}" cy="${y}" r="${r * (.7 + .3 * Math.sin(t * 2 + i))}" fill="#fffde7"/>`; } return o; };
const grass = (y = 760, c = '#7cb342', c2 = '#689f38') => `<rect x="-400" y="${y}" width="2400" height="600" fill="${c}"/><path d="M-400 ${y} Q400 ${y - 30} 800 ${y} T2000 ${y}" fill="${c2}" opacity=".5"/>`;
function room(wall = '#ffe0b2', floor = '#bcaaa4', win = true, night = false) {
  return `<rect x="-400" y="-300" width="2400" height="1100" fill="${night ? '#5c4a7a' : wall}"/><rect x="-400" y="740" width="2400" height="500" fill="${night ? '#4a3b5c' : floor}"/>
  <rect x="-400" y="728" width="2400" height="16" fill="${night ? '#3a2d4a' : '#8d6e63'}"/>
  ${win ? `<g transform="translate(1180 170)"><rect width="300" height="240" rx="14" fill="${night ? '#1a237e' : '#b3e5fc'}" stroke="#fff" stroke-width="14"/><path d="M150 0v240M0 120h300" stroke="#fff" stroke-width="10"/>${night ? '<circle cx="80" cy="70" r="30" fill="#fff9c4"/>' : `<path d="M10 230 L80 140 L130 200 L190 110 L290 230Z" fill="#9fa8da"/><path d="M170 132 L190 110 L210 132Z" fill="#fff"/>`}</g>` : ''}`;
}
const keySvg = (s = 1, withHorse = true) => `<g transform="scale(${s})"><circle cx="0" cy="0" r="30" fill="none" stroke="#ffb300" stroke-width="12"/><rect x="26" y="-8" width="100" height="16" rx="6" fill="#ffb300"/><rect x="96" y="6" width="12" height="22" fill="#ffb300"/><rect x="114" y="6" width="12" height="16" fill="#ffb300"/>
 ${withHorse ? `<path d="M-30 0 Q-50 30 -46 56" stroke="#e65100" stroke-width="5" fill="none"/><g transform="translate(-46 92) scale(.32)">${horseHead()}</g>` : ''}</g>`;
const horseHead = () => `<path d="M-40 60 L-30 -40 Q0 -90 50 -60 L80 -10 Q90 20 60 20 L30 10 L30 60Z" fill="#a0612c" stroke="#5d3a1a" stroke-width="6"/><path d="M-30 -40 Q-10 -70 20 -76" stroke="#3e2723" stroke-width="16" fill="none"/><circle cx="35" cy="-35" r="7" fill="#222"/>`;
function stairs(x, y, n, lit, s = 1) {
  let o = ''; for (let i = 0; i < n; i++) o += `<rect x="${i * 90}" y="${-i * 60 - 60}" width="90" height="${i * 60 + 60}" fill="${i < lit ? '#ffb74d' : '#e0e0e0'}" stroke="#fff" stroke-width="5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}
const clock = (x, y, r, hh, mm, c = '#7e57c2') => { const ha = (hh % 12 + mm / 60) * 30, ma = mm * 6; return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" stroke="${c}" stroke-width="${r / 8}"/>${[...Array(12)].map((_, i) => `<rect x="-3" y="${-r + 12}" width="6" height="${r / 7}" fill="#9e9e9e" transform="rotate(${i * 30})"/>`).join('')}<rect x="-5" y="${-r * .5}" width="10" height="${r * .5}" rx="5" fill="#37474f" transform="rotate(${ha})"/><rect x="-3.5" y="${-r * .78}" width="7" height="${r * .78}" rx="3" fill="#e53935" transform="rotate(${ma})"/><circle r="8" fill="#37474f"/></g>`; };
const bag = (x, y, s = 1, c = '#26a69a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -60 Q0 -100 30 -60" stroke="${c}" stroke-width="10" fill="none"/><rect x="-60" y="-60" width="120" height="90" rx="20" fill="${c}"/><rect x="-36" y="-30" width="72" height="34" rx="10" fill="#fff" opacity=".35"/></g>`;
const bread = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="70" ry="38" fill="#d7a35a"/><path d="M-40 -20 q10 30 0 40 M-5 -26 q10 30 0 46 M30 -20 q10 30 0 40" stroke="#a66b2a" stroke-width="6" fill="none"/></g>`;
const blocks = (x, y, n, s = 1) => { const cols = ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc']; let o = ''; for (let i = 0; i < n; i++) o += `<rect x="${-36 + (i % 2) * 6}" y="${-72 * (i + 1)}" width="72" height="72" rx="8" fill="${cols[i % 5]}" stroke="#fff" stroke-width="4"/><text x="${(i % 2) * 6}" y="${-72 * i - 22}" font-family="Lalezar" font-size="40" fill="#fff" text-anchor="middle">${'أبتثج'[i % 5]}</text>`; return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`; };
const remote = (x, y, s = 1, a = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${a})"><rect x="-26" y="-80" width="52" height="160" rx="18" fill="#37474f"/><circle cy="-50" r="11" fill="#e53935"/>${[0, 1, 2].map(r => [0, 1].map(c => `<circle cx="${-10 + c * 20}" cy="${-15 + r * 24}" r="7" fill="#90a4ae"/>`).join('')).join('')}</g>`;
const battery = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="22" fill="#cfd8dc" stroke="#90a4ae" stroke-width="4"/><circle r="12" fill="#eceff1"/><path d="M-6 0h12M0 -6v12" stroke="#607d8b" stroke-width="3"/></g>`;
const phone = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-24" y="-44" width="48" height="88" rx="10" fill="#263238"/><rect x="-18" y="-34" width="36" height="62" rx="4" fill="#4fc3f7"/></g>`;
function logo(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="78" fill="#6a1b9a"/><circle r="70" fill="none" stroke="#ce93d8" stroke-width="3"/>
  <circle cx="-12" cy="22" r="30" fill="#29b6f6"/><path d="M-36 12 q14 -10 24 4 q10 12 22 -4 M-38 30 q16 8 30 -2" stroke="#66bb6a" stroke-width="7" fill="none"/>
  <path d="M28 -54 Q58 -54 58 -24 Q58 0 34 10 L22 10 Q0 0 0 -24 Q0 -54 28 -54Z" fill="#ff7043"/><path d="M14 -48 Q28 -60 42 -48" stroke="#ffca28" stroke-width="6" fill="none"/>
  <path d="M22 10 L26 24 M34 10 L30 24" stroke="#fff" stroke-width="3"/><rect x="20" y="24" width="16" height="12" rx="3" fill="#8d6e63"/>
  ${tx(0, 112, 'حواديت حول العالم', 26, '#fff', 800, 'stroke="#6a1b9a" stroke-width="6" paint-order="stroke"')}</g>`;
}
const flagKG = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-75" y="-45" width="150" height="90" fill="#e8112d"/><circle r="22" fill="#ffef00"/>${[...Array(20)].map((_, i) => `<rect x="-2" y="-36" width="4" height="12" fill="#ffef00" transform="rotate(${i * 18})"/>`).join('')}<circle r="14" fill="#e8112d"/><circle r="11" fill="#ffef00"/></g>`;


// ===== channel style: chibi characters with dark outlines (matches published episodes) =====
const OL = '#2b2140', SW = 5;
// restyle shared UI: outlined bubbles / pills / captions
bubble = function (x, y, w, h, s, size = 36, tailX = .5, color = OL, tailDown = true) {
  const tx0 = x + w * tailX;
  const tail = tailDown ? `M${tx0 - 20} ${y + h - 3} L${tx0 - 6} ${y + h + 34} L${tx0 + 20} ${y + h - 3}Z` : `M${tx0 - 20} ${y + 3} L${tx0 - 6} ${y - 34} L${tx0 + 20} ${y + 3}Z`;
  return `<g><rect x="${x + 6}" y="${y + 8}" width="${w}" height="${h}" rx="${Math.min(40, h / 2)}" fill="#000" opacity=".12"/>
  <path d="${tail}" fill="#fff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(40, h / 2)}" fill="#fff" stroke="${OL}" stroke-width="5"/>
  <path d="${tail}" fill="#fff"/>${tx(x + w / 2, y + h / 2 + size * .36, s, size, '#2b2140')}</g>`;
};
const caption = (s, color = '#1565c0') => { const w = s.length * 19 + 90; return `<g><rect x="${800 - w / 2 + 5}" y="38" width="${w}" height="64" rx="32" fill="#000" opacity=".12"/><rect x="${800 - w / 2}" y="32" width="${w}" height="64" rx="32" fill="#fff" stroke="${OL}" stroke-width="5"/>${tx(800, 76, s, 34, color)}</g>`; };
const shadow = (x, y, rx = 60) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .17}" fill="#000" opacity=".18"/>`;
const starP = (x, y, r = 16, c = '#fff') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; };

let ACTX = null;
function cface(mood, t, talk, ph = 0, r = 60) {
  const lk = ACTX || { lx: 0, ly: 0, mouth: null };
  const blink = ((t + ph) % 3.9) < .13, ey = -4, ex = r * .33;
  let eyes = blink ? `<path d="M${-ex - 9} ${ey} h18 M${ex - 9} ${ey} h18" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`
    : mood === 'happy' ? `<path d="M${-ex - 10} ${ey + 4} q10 -13 20 0 M${ex - 10} ${ey + 4} q10 -13 20 0" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`
      : `<g transform="translate(${lk.lx} ${lk.ly})"><circle cx="${-ex}" cy="${ey}" r="${mood === 'o' ? 11 : 10}" fill="${OL}"/><circle cx="${ex}" cy="${ey}" r="${mood === 'o' ? 11 : 10}" fill="${OL}"/><circle cx="${-ex + 3}" cy="${ey - 4}" r="3.5" fill="#fff"/><circle cx="${ex + 3}" cy="${ey - 4}" r="3.5" fill="#fff"/></g>`;
  let brows = '';
  if (mood === 'sad' || mood === 'worried') brows = `<path d="M${-ex - 12} ${ey - 20} L${-ex + 8} ${ey - 26} M${ex - 8} ${ey - 26} L${ex + 12} ${ey - 20}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`;
  if (mood === 'angry' || mood === 'determined') brows = `<path d="M${-ex - 12} ${ey - 26} L${-ex + 8} ${ey - 18} M${ex - 8} ${ey - 18} L${ex + 12} ${ey - 26}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`;
  let m;
  if (lk.mouth != null && lk.mouth > .12) { const q = lk.mouth; m = `<ellipse cx="0" cy="${r * .36}" rx="${15 - q * 4}" ry="${3 + q * 12}" fill="#8e1444" stroke="${OL}" stroke-width="3"/>` + (q > .5 ? `<ellipse cx="0" cy="${r * .36 + q * 7}" rx="7" ry="${q * 4}" fill="#ff8a9b"/>` : ''); }
  else if (talk) m = `<ellipse cx="0" cy="${r * .36}" rx="11" ry="9" fill="#c2185b" stroke="${OL}" stroke-width="3"/>`;
  else if (mood === 'happy') m = `<path d="M-17 ${r * .26} Q0 ${r * .62} 17 ${r * .26}Z" fill="#c2185b" stroke="${OL}" stroke-width="3"/>`;
  else if (mood === 'o') m = `<ellipse cx="0" cy="${r * .38}" rx="9" ry="12" fill="#c2185b" stroke="${OL}" stroke-width="3"/>`;
  else if (mood === 'sad') m = `<path d="M-13 ${r * .44} Q0 ${r * .26} 13 ${r * .44}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'worried') m = `<path d="M-13 ${r * .38} q6 -6 13 0 q6 6 13 0" stroke="${OL}" stroke-width="4" fill="none"/>`;
  else if (mood === 'determined') m = `<path d="M-12 ${r * .36} h24" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`;
  else m = `<path d="M-14 ${r * .3} Q0 ${r * .46} 14 ${r * .3}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return brows + eyes + m + `<circle cx="${-r * .55}" cy="${r * .22}" r="${r * .16}" fill="#ff8a80" opacity=".55"/><circle cx="${r * .55}" cy="${r * .22}" r="${r * .16}" fill="#ff8a80" opacity=".55"/>`;
}
const arm = (sx, sy, len, rot, fill, skin) => `<g transform="rotate(${rot} ${sx} ${sy})"><rect x="${sx - 11}" y="${sy}" width="22" height="${len}" rx="11" fill="${fill}" stroke="${OL}" stroke-width="${SW}"/><circle cx="${sx}" cy="${sy + len + 2}" r="11" fill="${skin}" stroke="${OL}" stroke-width="4"/></g>`;
function armRaw(o, side, t) {
  if (o.up) return -side * (150 + Math.sin(t * 9) * 8); if (o.hug) return -side * 62;
  if (o.wave && side > 0) return -(140 + Math.sin(t * 9) * 20);
  if (o.point && side > 0) return -98; if (o.hold && side > 0) return -55; if (o.hold2) return -side * 60;
  if (o.clap) return side * (55 + Math.abs(Math.sin(t * 10)) * 25);
  if (o.gest) return -side * (28 + Math.sin(t * 5 + side) * 20);
  const w = (o.walk || o.run) ? Math.sin(t * (o.run ? 13 : 8)) : 0;
  return -side * (9 + Math.sin(t * 2.2) * 2) - side * w * 26;
}
function armRot(o, side, t) { return o._arm ? o._arm[side > 0 ? 1 : 0] : armRaw(o, side, t); }
// kid / teen
function kidC(x, y, s, o) {
  const t = o.t || 0, skin = o.skin || '#f6d0a8', r = o.teen ? 60 : 62;
  const legH = o.teen ? 58 : 46, bodyH = o.teen ? 108 : 96, bw = o.teen ? 96 : 92;
  const hip = -legH - 6, sh = hip - bodyH + 10, hy = sh - r + 8;
  const w = (o.walk || o.run) ? Math.sin(t * (o.run ? 13 : 8)) : 0;
  const leg = (dx, a) => `<g transform="rotate(${a * 18} ${dx} ${hip})"><rect x="${dx - 13}" y="${hip}" width="26" height="${legH + 2}" fill="${o.pants || '#1e4fa3'}" stroke="${OL}" stroke-width="${SW}"/><ellipse cx="${dx + (o.flip ? -5 : 5)}" cy="-6" rx="22" ry="11" fill="${o.shoes || '#e53935'}" stroke="${OL}" stroke-width="4"/></g>`;
  let back = '', front = '';
  const hc = o.hair || '#2b2140';
  if (o.girl) {
    back = `<path d="M${-r - 8} ${hy} Q${-r - 10} ${hy - r * 1.25} 0 ${hy - r * 1.12} Q${r + 10} ${hy - r * 1.25} ${r + 8} ${hy} L${r + 6} ${hy + r * 1.55} Q${r * .6} ${hy + r * 1.7} ${r * .2} ${hy + r * 1.4} L${-r * .2} ${hy + r * 1.4} Q${-r * .6} ${hy + r * 1.7} ${-r - 6} ${hy + r * 1.55}Z" fill="${hc}" stroke="${OL}" stroke-width="${SW}"/>`;
    front = `<path d="M${-r + 2} ${hy - 4} Q${-r} ${hy - r * 1.08} 0 ${hy - r * 1.02} Q${r} ${hy - r * 1.08} ${r - 2} ${hy - 4} Q${r * .55} ${hy - r * .62} ${r * .05} ${hy - r * .7} Q${-r * .5} ${hy - r * .55} ${-r + 2} ${hy - 4}Z" fill="${hc}"/>` +
      (o.bow ? `<g transform="translate(${r * .62} ${hy - r * .78}) rotate(20)"><path d="M0 0 L-24 -15 L-24 15Z M0 0 L24 -15 L24 15Z" fill="${o.bow}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><circle r="7" fill="${o.bow}" stroke="${OL}" stroke-width="3"/></g>` : '');
  } else if (o.curly) {
    front = [...Array(9)].map((_, i) => { const a = Math.PI * (1.05 + i * .11); return `<circle cx="${Math.cos(a) * r * .86}" cy="${hy + Math.sin(a) * r * .86}" r="${r * .27}" fill="${hc}"/>`; }).join('');
  } else {
    front = `<path d="M${-r - 3} ${hy + 6} Q${-r - 4} ${hy - r * 1.18} 0 ${hy - r * 1.06} Q${r + 4} ${hy - r * 1.18} ${r + 3} ${hy + 6} Q${r * .7} ${hy - r * .5} ${r * .25} ${hy - r * .58} L${r * .05} ${hy - r * .38} L${-r * .2} ${hy - r * .6} Q${-r * .7} ${hy - r * .5} ${-r - 3} ${hy + 6}Z" fill="${hc}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  const body = o.dress
    ? `<path d="M${-bw / 2 + 6} ${sh} Q0 ${sh - 10} ${bw / 2 - 6} ${sh} L${bw / 2 + 18} ${hip + 4} L${-bw / 2 - 18} ${hip + 4}Z" fill="${o.shirt}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`
    : `<rect x="${-bw / 2}" y="${sh}" width="${bw}" height="${bodyH}" rx="28" fill="${o.shirt}" stroke="${OL}" stroke-width="${SW}"/>`;
  const gloves = o.gloves ? 1 : 0;
  const held = o.holdSvg ? `<g transform="translate(${bw / 2 + 58} ${sh + 52})">${o.holdSvg}</g>` : '';
  const g = shadow(0, 0, 58) + back + leg(-20, w) + leg(20, -w) +
    arm(-bw / 2 + 4, sh + 12, 70, armRot(o, -1, t), o.sleeve || o.shirt, gloves ? '#43a047' : skin) + body +
    (o.nostar ? '' : starP(0, sh + bodyH * .45, 17)) + (o.number ? tx(0, sh + bodyH * .55, o.number, 34, '#fff') : '') +
    arm(bw / 2 - 4, sh + 12, 70, armRot(o, 1, t), o.sleeve || o.shirt, gloves ? '#43a047' : skin) +
    `<circle cx="${-r + 2}" cy="${hy + 6}" r="12" fill="${skin}" stroke="${OL}" stroke-width="4"/><circle cx="${r - 2}" cy="${hy + 6}" r="12" fill="${skin}" stroke="${OL}" stroke-width="4"/>` +
    `<circle cx="0" cy="${hy}" r="${r}" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/>${front}<g transform="translate(0 ${hy + 6})">${cface(o.mood || 'smile', t, o.talk, o.ph || 0, r)}</g>` + held;
  const by = o.bounce ? -Math.abs(Math.sin(t * 6)) * 24 : (o.walk || o.run ? -Math.abs(w) * 6 : 0);
  return `<g transform="translate(${x} ${y + by}) scale(${s})">${g}</g>`;
}
// adult woman: hijab (Muslim names) or headwrap
function womanC(x, y, s, o) {
  const t = o.t || 0, skin = o.skin || '#f6d0a8', dress = o.dress || '#43a047', hij = o.hijab || '#f48fb1';
  const top = -290, hy = -232;
  const g = shadow(0, 0, 62) + `<ellipse cx="-20" cy="-8" rx="17" ry="10" fill="#5d4037" stroke="${OL}" stroke-width="4"/><ellipse cx="20" cy="-8" rx="17" ry="10" fill="#5d4037" stroke="${OL}" stroke-width="4"/>` +
    arm(-48, -175, 92, armRot(o, -1, t), dress, skin) +
    `<path d="M-46 -190 Q0 -205 46 -190 L66 -14 L-66 -14Z" fill="${dress}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>` +
    (o.belt !== false ? `<path d="M-38 -118 Q0 -108 38 -118" stroke="#fdd835" stroke-width="7" fill="none" stroke-linecap="round"/>` : '') +
    (o.apron ? `<rect x="-34" y="-150" width="68" height="110" rx="12" fill="#fff" stroke="${OL}" stroke-width="4"/>` : '') +
    arm(48, -175, 92, armRot(o, 1, t), dress, skin) +
    (o.wrap
      ? `<circle cx="0" cy="${hy}" r="54" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><path d="M-60 ${hy - 10} Q-70 ${hy - 110} 0 ${hy - 115} Q70 ${hy - 110} 60 ${hy - 10} Q30 ${hy - 40} 0 ${hy - 42} Q-30 ${hy - 40} -60 ${hy - 10}Z" fill="${o.wrap}" stroke="${OL}" stroke-width="${SW}"/><path d="M-40 ${hy - 70} q40 -25 80 0 M-46 ${hy - 45} q46 -25 92 0" stroke="#fdd835" stroke-width="6" fill="none"/>`
      : `<path d="M-74 ${hy + 10} Q-78 ${hy - 82} 0 ${hy - 84} Q78 ${hy - 82} 74 ${hy + 10} L84 ${hy + 92} Q0 ${hy + 110} -84 ${hy + 92}Z" fill="${hij}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><ellipse cx="0" cy="${hy + 2}" rx="50" ry="54" fill="${skin}" stroke="${OL}" stroke-width="4"/>`) +
    `<g transform="translate(0 ${hy + 6})">${cface(o.mood || 'smile', t, o.talk, o.ph || 0, 52)}</g>` + (o.holdSvg ? `<g transform="translate(130 -124)">${o.holdSvg}</g>` : '');
  const by = (o.walk ? -Math.abs(Math.sin(t * 8)) * 6 : 0);
  return `<g transform="translate(${x} ${y + by}) scale(${s})">${g}</g>`;
}
// man: long coat with buttons + moustache
function manC(x, y, s, o) {
  const t = o.t || 0, skin = o.skin || '#f0c49b', coat = o.coat || '#6d4c41', hy = -238;
  const g = shadow(0, 0, 64) + `<rect x="-36" y="-40" width="26" height="36" fill="#3e2723" stroke="${OL}" stroke-width="4"/><rect x="10" y="-40" width="26" height="36" fill="#3e2723" stroke="${OL}" stroke-width="4"/>` +
    `<ellipse cx="-24" cy="-6" rx="20" ry="10" fill="#3e2723" stroke="${OL}" stroke-width="4"/><ellipse cx="24" cy="-6" rx="20" ry="10" fill="#3e2723" stroke="${OL}" stroke-width="4"/>` +
    arm(-54, -180, 100, armRot(o, -1, t), coat, skin) +
    `<rect x="-58" y="-190" width="116" height="160" rx="24" fill="${coat}" stroke="${OL}" stroke-width="${SW}"/><path d="M0 -186 V-34" stroke="${OL}" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<circle cx="9" cy="${-165 + i * 34}" r="5" fill="#fdd835"/>`).join('')}` +
    arm(54, -180, 100, armRot(o, 1, t), coat, skin) +
    `<circle cx="-58" cy="${hy + 6}" r="12" fill="${skin}" stroke="${OL}" stroke-width="4"/><circle cx="58" cy="${hy + 6}" r="12" fill="${skin}" stroke="${OL}" stroke-width="4"/><circle cx="0" cy="${hy}" r="58" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/>` +
    `<path d="M-60 ${hy + 4} Q-62 ${hy - 70} 0 ${hy - 64} Q62 ${hy - 70} 60 ${hy + 4} Q50 ${hy - 34} 0 ${hy - 40} Q-50 ${hy - 34} -60 ${hy + 4}Z" fill="${o.hair || OL}"/>` +
    `<g transform="translate(0 ${hy + 6})">${cface(o.mood || 'smile', t, o.talk, o.ph || 0, 56)}</g><path d="M-22 ${hy + 22} q11 -9 22 0 q11 -9 22 0" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
function babyC(x, y, s, o = {}) {
  const t = o.t || 0, sk = '#f8d7b5';
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 70)}<ellipse cx="0" cy="-34" rx="72" ry="34" fill="#fff176" stroke="${OL}" stroke-width="${SW}"/>
   <rect x="-48" y="-128" width="96" height="100" rx="42" fill="#fff176" stroke="${OL}" stroke-width="${SW}"/>
   ${arm(-44, -118, 52, 25 - Math.sin(t * 5) * 18, '#fff176', sk)}${arm(44, -118, 52, o.reach ? -110 : -25 + Math.sin(t * 5 + 1) * 18, '#fff176', sk)}
   ${o.holdSvg ? `<g transform="translate(110 -170)">${o.holdSvg}</g>` : ''}
   <circle cx="0" cy="-178" r="58" fill="${sk}" stroke="${OL}" stroke-width="${SW}"/><path d="M-6 -236 q10 -18 20 -2" stroke="${OL}" stroke-width="5" fill="none"/>
   <g transform="translate(0 -172)">${cface(o.mood || 'happy', t, o.talk, .7, 52)}</g></g>`;
}

// ---------- props & backgrounds (outlined) ----------
const sunF = (x, y, t) => `<g transform="translate(${x} ${y})"><g transform="rotate(${t * 6})">${[...Array(12)].map((_, i) => `<path d="M-9 -88 L0 -118 L9 -88Z" fill="#fdd835" stroke="${OL}" stroke-width="3" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="70" fill="#ffeb3b" stroke="${OL}" stroke-width="4"/><circle cx="-22" cy="-10" r="7" fill="${OL}"/><circle cx="22" cy="-10" r="7" fill="${OL}"/><path d="M-24 16 Q0 38 24 16" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-40" cy="12" r="9" fill="#ff8a80" opacity=".6"/><circle cx="40" cy="12" r="9" fill="#ff8a80" opacity=".6"/></g>`;
const skyB = (a = '#4fc3f7', b = '#b3e5fc') => `<defs><linearGradient id="skb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-400" y="-300" width="2400" height="1500" fill="url(#skb)"/>`;
const cloudO = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 20 Q-100 -20 -55 -22 Q-40 -60 0 -50 Q40 -70 60 -30 Q100 -30 95 20Z" fill="#fff" stroke="${OL}" stroke-width="3" opacity=".95"/></g>`;
const hills = (y = 640, c1 = '#7cb342', c2 = '#558b2f') => `<path d="M-200 ${y} Q100 ${y - 170} 380 ${y - 40} Q600 ${y - 200} 860 ${y - 50} Q1120 ${y - 210} 1380 ${y - 60} Q1560 ${y - 160} 1800 ${y - 20} L1800 1100 L-200 1100Z" fill="${c2}" stroke="${OL}" stroke-width="4"/><path d="M-200 ${y + 80} Q300 ${y - 30} 700 ${y + 60} T1800 ${y + 40} L1800 1100 L-200 1100Z" fill="${c1}" stroke="${OL}" stroke-width="4"/>`;
const groundO = (y = 760, c = '#8bc34a') => `<rect x="-400" y="${y}" width="2400" height="600" fill="${c}" stroke="${OL}" stroke-width="4"/>`;
function roomO(wall = '#fff3e0', floor = '#d7ccc8', night = false) {
  return `<rect x="-400" y="-300" width="2400" height="1100" fill="${night ? '#4a3f6b' : wall}"/><rect x="-400" y="750" width="2400" height="500" fill="${night ? '#3b3156' : floor}" stroke="${OL}" stroke-width="5"/>
  <g transform="translate(1150 160)"><rect width="280" height="230" rx="8" fill="${night ? '#1a237e' : '#b3e5fc'}" stroke="${OL}" stroke-width="6"/><path d="M140 0v230M0 115h280" stroke="${OL}" stroke-width="5"/>${night ? `<circle cx="80" cy="60" r="26" fill="#fff9c4" stroke="${OL}" stroke-width="3"/>` : ''}</g>`;
}
function classO(t) {
  return roomO('#e8f5e9', '#bcaaa4') + `<g transform="translate(330 120)"><rect width="640" height="300" rx="10" fill="#2e7d32" stroke="${OL}" stroke-width="8"/><rect x="-10" y="300" width="660" height="18" fill="#8d6e63" stroke="${OL}" stroke-width="4"/></g>`;
}
const desk = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-110" width="180" height="22" rx="6" fill="#a1887f" stroke="${OL}" stroke-width="4"/><rect x="-80" y="-90" width="14" height="90" fill="#8d6e63" stroke="${OL}" stroke-width="3"/><rect x="66" y="-90" width="14" height="90" fill="#8d6e63" stroke="${OL}" stroke-width="3"/></g>`;
const chair = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-45" y="-150" width="90" height="80" rx="10" fill="#ffb74d" stroke="${OL}" stroke-width="4"/><rect x="-50" y="-72" width="100" height="18" rx="5" fill="#ffa726" stroke="${OL}" stroke-width="4"/><path d="M-40 -54 V0 M40 -54 V0" stroke="${OL}" stroke-width="8"/></g>`;
function chessBoard(x, y, s = 1, pieces = true) {
  let o = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o += `<rect x="${-80 + c * 40}" y="${-80 + r * 40}" width="40" height="40" fill="${(r + c) % 2 ? '#5d4037' : '#ffe0b2'}"/>`;
  const piece = (px, py, c) => `<g transform="translate(${px} ${py})"><path d="M-10 0 L10 0 L6 -16 Q12 -26 0 -32 Q-12 -26 -6 -16Z" fill="${c}" stroke="${OL}" stroke-width="3"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-86" y="-86" width="172" height="172" rx="6" fill="#8d6e63" stroke="${OL}" stroke-width="5"/>${o}<rect x="-80" y="-80" width="160" height="160" fill="none" stroke="${OL}" stroke-width="3"/>
   ${pieces ? piece(-40, -50, '#fff') + piece(20, -10, '#fff') + piece(-20, 50, '#212121') + piece(40, 30, '#212121') : ''}</g>`;
}
const ball = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})"><circle r="30" fill="#fff" stroke="${OL}" stroke-width="4"/><path d="M0 -12 L11 -4 L7 10 L-7 10 L-11 -4Z" fill="${OL}"/><path d="M0 -12 V-30 M11 -4 L28 -9 M7 10 L17 24 M-7 10 L-17 24 M-11 -4 L-28 -9" stroke="${OL}" stroke-width="3"/></g>`;
function pitch() {
  return skyB() + `<rect x="-400" y="560" width="2400" height="700" fill="#66bb6a" stroke="${OL}" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${-400 + i * 400}" y="560" width="200" height="700" fill="#5cad60"/>`).join('')}
  <path d="M-400 600 H2000" stroke="#fff" stroke-width="6"/><ellipse cx="1300" cy="760" rx="220" ry="60" fill="none" stroke="#fff" stroke-width="6"/>
  <g transform="translate(180 760)"><rect x="-20" y="-330" width="20" height="330" fill="#fff" stroke="${OL}" stroke-width="4"/><rect x="-20" y="-330" width="300" height="20" fill="#fff" stroke="${OL}" stroke-width="4"/>
  <path d="M0 -310 L60 -260 V0" fill="none" stroke="${OL}" stroke-width="3"/>${[...Array(6)].map((_, i) => `<path d="M${20 + i * 45} -310 L${60 + i * 40} -260 V0" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`).join('')}${[...Array(6)].map((_, i) => `<path d="M0 ${-260 + i * 45} H280" stroke="#fff" stroke-width="2" opacity=".6"/>`).join('')}<rect x="260" y="-330" width="20" height="330" fill="#fff" stroke="${OL}" stroke-width="4"/></g>`;
}
const castLeg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-140" y="-34" width="260" height="68" rx="30" fill="#fafafa" stroke="${OL}" stroke-width="5"/><path d="M-100 -34 v68 M-60 -34 v68 M-20 -34 v68 M20 -34 v68 M60 -34 v68" stroke="#e0e0e0" stroke-width="4"/><ellipse cx="128" cy="0" rx="22" ry="30" fill="#8d5a3b" stroke="${OL}" stroke-width="4"/></g>`;
function ganzaBed(x, y, s, o = {}) {
  const t = o.t || 0;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-260" y="-150" width="520" height="150" rx="14" fill="#90caf9" stroke="${OL}" stroke-width="5"/><rect x="-280" y="-300" width="40" height="300" rx="10" fill="#8d6e63" stroke="${OL}" stroke-width="5"/><rect x="240" y="-220" width="40" height="220" rx="10" fill="#8d6e63" stroke="${OL}" stroke-width="5"/>
   <rect x="-235" y="-215" width="140" height="70" rx="30" fill="#fff" stroke="${OL}" stroke-width="5"/>
   ${kidC(-130, -95, .9, Object.assign({ shirt: '#43a047', skin: '#8d5a3b', curly: true, hair: '#1b1b1b', ph: .9, t }, o))}
   <path d="M-210 -150 Q0 -200 240 -150 L240 -40 L-210 -40Z" fill="#ffcc80" stroke="${OL}" stroke-width="5"/>${castLeg(110, -175, .9)}${o.castText ? `<g transform="translate(110 -168)">${tx(0, 8, o.castText, 18, '#1565c0')}</g>` : ''}</g>`;
}
const phoneO = (x, y, s = 1, screen = '') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-130" width="140" height="260" rx="22" fill="#263238" stroke="${OL}" stroke-width="5"/><rect x="-58" y="-112" width="116" height="214" rx="8" fill="#e3f2fd"/><g>${screen}</g><circle cy="114" r="7" fill="#90a4ae"/></g>`;
const calendar = (x, y, s, top, big) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-110" y="-110" width="220" height="220" rx="18" fill="#fff" stroke="${OL}" stroke-width="6"/><rect x="-110" y="-110" width="220" height="64" rx="18" fill="#e53935" stroke="${OL}" stroke-width="6"/>${tx(0, -66, top, 30, '#fff')}${tx(0, 54, big, 72, OL)}</g>`;
const card = (x, y, s, scribble = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-130" y="-90" width="260" height="180" rx="12" fill="#fff59d" stroke="${OL}" stroke-width="5"/>${tx(0, -20, 'ألف سلامة', 40, '#d81b60')}${tx(0, 30, 'يا بطل!', 36, '#1565c0')}${heart(-100, -70, .4)}${heart(100, 50, .4)}
  ${scribble > 0 ? `<path d="M-110 60 q20 -40 40 0 t40 0 t40 0 t40 0" stroke="#43a047" stroke-width="7" fill="none" stroke-dasharray="${scribble * 260} 400" stroke-linecap="round"/><path d="M60 -70 q15 25 30 0 t30 0" stroke="#ff6f00" stroke-width="7" fill="none" stroke-dasharray="${Math.max(0, scribble - .5) * 200} 400" stroke-linecap="round"/>` : ''}</g>`;
const notebook = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-90" width="140" height="180" rx="8" fill="#42a5f5" stroke="${OL}" stroke-width="5"/><rect x="-50" y="-60" width="100" height="40" rx="6" fill="#fff" stroke="${OL}" stroke-width="3"/>${tx(0, -32, 'دروس', 22, OL)}<path d="M-70 -70 h-12 M-70 -40 h-12 M-70 -10 h-12 M-70 20 h-12 M-70 50 h-12" stroke="${OL}" stroke-width="5"/></g>`;
const bagO = (x, y, s = 1, c = '#26a69a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 -70 Q0 -120 40 -70" stroke="${OL}" stroke-width="12" fill="none"/><path d="M-40 -70 Q0 -120 40 -70" stroke="${c}" stroke-width="6" fill="none"/><rect x="-80" y="-70" width="160" height="120" rx="24" fill="${c}" stroke="${OL}" stroke-width="5"/><rect x="-50" y="-30" width="100" height="44" rx="12" fill="#fff" opacity=".4" stroke="${OL}" stroke-width="3"/></g>`;
const basket = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L-50 -80 L50 -80 L60 0Z" fill="#ffe0b2" stroke="${OL}" stroke-width="5"/><path d="M-50 -80 L0 -190 L50 -80Z" fill="#ffe0b2" stroke="${OL}" stroke-width="5"/>
  <path d="M-55 -30 l18 -22 l18 22 l18 -22 l18 22 l18 -22 l18 22" stroke="#d81b60" stroke-width="6" fill="none"/><path d="M-35 -110 l12 -18 l12 18 l12 -18 l12 18 l12 -18" stroke="#1e88e5" stroke-width="5" fill="none"/><circle cy="-192" r="10" fill="#d81b60" stroke="${OL}" stroke-width="3"/></g>`;
const crutch = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-190" width="12" height="190" rx="5" fill="#b0bec5" stroke="${OL}" stroke-width="3"/><rect x="-26" y="-200" width="52" height="16" rx="8" fill="#78909c" stroke="${OL}" stroke-width="3"/><rect x="-18" y="-110" width="36" height="12" rx="6" fill="#78909c" stroke="${OL}" stroke-width="3"/></g>`;
function ambulance(x, y, s = 1, faceLeft = true, t = 0) {
  const g = `<rect x="-170" y="-150" width="250" height="130" rx="14" fill="#fff" stroke="${OL}" stroke-width="5"/><path d="M80 -120 L150 -120 L180 -70 L180 -20 L80 -20Z" fill="#fff" stroke="${OL}" stroke-width="5"/><path d="M95 -108 L140 -108 L160 -72 L95 -72Z" fill="#81d4fa" stroke="${OL}" stroke-width="4"/>
  <rect x="-170" y="-75" width="350" height="16" fill="#e53935"/><path d="M-60 -125 v50 M-85 -100 h50" stroke="#e53935" stroke-width="16"/><rect x="-10" y="-172" width="40" height="22" rx="6" fill="${Math.sin(t * 12) > 0 ? '#2196f3' : '#e53935'}" stroke="${OL}" stroke-width="4"/>
  <circle cx="-100" cy="-16" r="30" fill="#37474f" stroke="${OL}" stroke-width="5"/><circle cx="120" cy="-16" r="30" fill="#37474f" stroke="${OL}" stroke-width="5"/><circle cx="-100" cy="-16" r="10" fill="#cfd8dc"/><circle cx="120" cy="-16" r="10" fill="#cfd8dc"/>`;
  return `<g transform="translate(${x} ${y}) scale(${faceLeft ? -s : s} ${s})">${g}</g>`;
}
function gorilla(x, y, s = 1, t = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-90" rx="95" ry="90" fill="#424242" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="-70" rx="50" ry="50" fill="#757575"/>
  <rect x="-110" y="-120" width="40" height="120" rx="20" fill="#424242" stroke="${OL}" stroke-width="5"/><rect x="70" y="-120" width="40" height="120" rx="20" fill="#424242" stroke="${OL}" stroke-width="5"/>
  <circle cx="0" cy="-200" r="62" fill="#424242" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="-185" rx="42" ry="36" fill="#8d6e63" stroke="${OL}" stroke-width="3"/><circle cx="-16" cy="-210" r="7" fill="#fff"/><circle cx="16" cy="-210" r="7" fill="#fff"/><circle cx="-16" cy="-210" r="4" fill="#111"/><circle cx="16" cy="-210" r="4" fill="#111"/><path d="M-12 -170 Q0 -162 12 -170" stroke="${OL}" stroke-width="4" fill="none"/></g>`;
}
const flagRW = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-75" y="-50" width="150" height="100" fill="#00a1de" stroke="${OL}" stroke-width="4"/><rect x="-75" y="0" width="150" height="25" fill="#fad201"/><rect x="-75" y="25" width="150" height="25" fill="#20603d"/><rect x="-75" y="-50" width="150" height="100" fill="none" stroke="${OL}" stroke-width="4"/>${[...Array(12)].map((_, i) => `<path d="M0 -10 L4 -2 L-4 -2Z" transform="translate(45 -25) rotate(${i * 30}) translate(0 -10)" fill="#fad201"/>`).join('')}<circle cx="45" cy="-25" r="9" fill="#fad201" stroke="#00a1de" stroke-width="2"/></g>`;
function houseHill(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-130" y="-170" width="260" height="170" fill="#ffcc80" stroke="${OL}" stroke-width="5"/><path d="M-160 -165 L0 -270 L160 -165Z" fill="#c62828" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><rect x="-30" y="-100" width="60" height="100" fill="#8d6e63" stroke="${OL}" stroke-width="4"/><rect x="-105" y="-130" width="55" height="50" fill="#b3e5fc" stroke="${OL}" stroke-width="4"/><rect x="50" y="-130" width="55" height="50" fill="#b3e5fc" stroke="${OL}" stroke-width="4"/></g>`;
}
const bulb = (x, y, s = 1, on = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${on ? `<circle r="70" fill="#fff59d" opacity=".5"/>` : ''}<circle cy="-10" r="42" fill="#ffeb3b" stroke="${OL}" stroke-width="5"/><rect x="-20" y="28" width="40" height="30" rx="6" fill="#90a4ae" stroke="${OL}" stroke-width="4"/></g>`;
const LOGO_REAL = true;
