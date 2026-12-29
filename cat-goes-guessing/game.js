{
const $ = id => document.getElementById(id), MAX = 20, HINT = 3, SURF = 170, START = 450, TIP_Y = 80;
const SIZE = { S: 'Small', M: 'Medium', L: 'Large', H: 'Huge' }, SCALE = { S: .7, M: .86, L: 1.05, H: 1.3 };
const DEPTH = { s: 'Near the surface', m: 'Mid-water', d: 'Deep', c: 'In the caves' };
/* x0, x1, the y range of each depth band, and fx: where the boat stops and the float sits */
const R = {
  shore:     { n: 'Shore', x: [200, 480], fx: 475, b: { s: [200, 350], m: [350, 480], d: [480, 630] } },
  shorecave: { n: 'Shore caves', x: [130, 440], fx: 420, b: { c: [745, 1045] } },
  offshore:  { n: 'Offshore', x: [480, 790], fx: 640, b: { s: [200, 440], m: [440, 660], d: [660, 910] } },
  ocean:     { n: 'Open ocean', x: [790, 1100], fx: 945, b: { s: [200, 440], m: [440, 660], d: [660, 910] } },
  basin:     { n: 'The Basin', x: [1100, 1360], fx: 1230, b: { s: [200, 440], m: [440, 680], d: [680, 980] } },
  reef:      { n: 'Coral Reef', x: [1360, 1700], fx: 1480, b: { s: [200, 335], m: [335, 475], d: [475, 625] } },
  reefcave:  { n: 'Reef caves', x: [1400, 1670], fx: 1600, b: { c: [745, 1045] } },
  dragon:    { n: 'Dragon waters', x: [1700, 2010], fx: 1800, b: { m: [200, 420], d: [420, 625] } },
  empty:     { n: 'The Empty', x: [1730, 1990], fx: 1925, b: { c: [745, 1045] } },
  silo:      { n: 'The Silo', x: [2010, 2370], fx: 2190, b: { s: [200, 420], m: [420, 680], d: [680, 1000] } },
  plateau:   { n: 'The Plateau', x: [2370, 2740], fx: 2500, b: { s: [200, 330], m: [330, 480], d: [480, 625] } },
  platcave:  { n: 'Plateau caves', x: [2420, 2710], fx: 2630, b: { c: [745, 1045] } },
  kelp:      { n: 'Kelp forest', x: [2740, 3200], fx: 2900, b: { s: [200, 330], m: [330, 480], d: [480, 625] } },
  labyrinth: { n: 'The Labyrinth', x: [2770, 3150], fx: 3030, b: { c: [745, 1045] } }
};
const path = f => [f.region, f.region + f.depth, f.region + f.depth + f.size, f.name];
const shared = (a, b) => { const p = path(a), q = path(b); let i = 0; while (i < 4 && p[i] === q[i]) i++; return i; };
const byName = new Map(FISH.map(f => [f.name, f]));
const norm = s => s.toLowerCase().replace(/[^a-z]/g, '');
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- saved state ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const dailyFish = day => { // a seeded shuffle per cycle, so no fish repeats until all have appeared
  const n = FISH.length, cyc = Math.floor(day / n), a = FISH.map((_, i) => i); let s = (cyc + 1) * 2654435761 >>> 0;
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return FISH[a[day % n]];
};
/* log holds guesses (fish names) and hints ({ out: [regions] } or { lv: 1 }) in order */
const fresh = m => ({ mode: m, day: today(), fish: (m === 'daily' ? dailyFish(today()) : FISH[Math.floor(Math.random() * FISH.length)]).name, g: [], log: [], hints: 0, over: '' });
const valid = s => s && byName.has(s.fish) && Array.isArray(s.g) && s.g.every(n => byName.has(n));
const saved = m => { const s = load('cgg2-' + m, null); if (valid(s)) return s; const old = load('cgg-' + m, null); return valid(old) ? { ...old, log: [...old.g] } : null; }; // games saved before hints changed
let mode = load('cgg-mode', 'daily'), S, seen = 0, busy = false, run = 0, boatX = START;
const stats = load('cgg-stats', { played: 0, won: 0, streak: 0, best: 0, last: 0 });
const persist = () => { save('cgg2-' + S.mode, S); save('cgg-mode', S.mode); };
const used = () => S.g.length + S.hints * HINT;
const target = () => byName.get(S.fish);
/* what the player has been shown so far: the newest guess stays secret until the cat reacts */
const known = () => { let k = 0; for (const e of S.log.slice(0, seen)) k = typeof e === 'string' ? Math.max(k, shared(byName.get(e), target())) : e.lv ? Math.min(3, k + 1) : k; return k; };
const over = () => seen === S.log.length ? S.over : '';
const ruledOut = () => new Set(S.log.slice(0, seen).flatMap(e => typeof e === 'string' ? (byName.get(e).region === target().region ? [] : [byName.get(e).region]) : e.out ?? []));
const home = () => known() || over() === 'won' ? R[target().region].fx : START;
const say = t => { $('say').textContent = t; };
/* counts down to 12 am local time, then swaps in the new daily fish */
function clock() {
  const d = new Date(), s = Math.max(0, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 1000));
  const t = [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
  document.querySelectorAll('[data-next]').forEach(e => { if (e.textContent !== t) e.textContent = t; });
  if (S.mode === 'daily' && S.day !== today()) { $('win').close(); open('daily'); say("It's a new day, so there is a new mystery fish."); }
}
function open(m, anew) {
  run++; mode = m; const old = saved(m);
  S = !anew && old && (m === 'free' || old.day === today()) ? old : fresh(m);
  seen = S.log.length; busy = false; persist(); $('guess').value = ''; suggest(); mood(''); setBoat(home()); render();
  const start = !S.log.length; say(start ? (m === 'daily' ? "Today's mystery fish is out there. Make your first cast." : 'A new mystery fish is out there. Make a cast.') : '');
  bubble(S.over ? '' : start ? 'Where should we fish?' : known() ? "It's around here somewhere." : 'Where to next?');
  camera(boatX, true);
}

/* ---------- map geometry ---------- */
const node = (f, lv) => { // 1 float, 2 depth, 3 size
  const r = R[f.region], cave = f.depth === 'c', top = r.b[f.depth][0];
  if (lv === 1) return [r.fx, SURF];
  if (lv === 2) return [(r.x[0] + r.x[1]) / 2 - 22, top + (cave ? 22 : 16)];
  return [r.x[0] + (r.x[1] - r.x[0]) * ({ S: .16, M: .4, L: .63, H: .86 })[f.size], top + (cave ? 58 : 46)];
};
const curve = (a, b, i, f) => i === 1 && f.depth === 'c' ? `M${a}C${a[0]} 420 ${b[0] + 22} 480 ${b[0] + 22} 640Q${b[0] + 22} 720 ${b}`
  : i === 1 ? `M${a}Q${a[0]} ${(a[1] + b[1]) / 2 + 20} ${b}` : `M${a}Q${a[0]} ${(a[1] + b[1]) / 2 + 8} ${b}`;
const blob = (x0, x1) => { const m = (x0 + x1) / 2, w = x1 - x0; return `M${m - 58} 632C${m - 40} 652 ${m - 34} 672 ${m - 70} 700C${x0 + w * .2} 716 ${x0 - 4} 742 ${x0 + 6} 800C${x0 + 26} 850 ${x0 - 34} 880 ${x0 - 16} 950C${x0 - 8} 1040 ${x0 + 60} 1036 ${x0 + w * .32} 1058S${x0 + w * .62} 1036 ${x0 + w * .74} 1060S${x1 + 20} 1040 ${x1 + 14} 960C${x1 - 14} 900 ${x1 + 34} 860 ${x1 + 6} 790C${x1 - 6} 730 ${x1 - w * .2} 734 ${m + 66} 700C${m + 36} 670 ${m + 42} 652 ${m + 60} 632Q${m} 646 ${m - 58} 632Z`; };
const FLOOR = 'M0 120C70 112 130 134 176 176C200 230 208 420 240 560Q280 630 380 636L455 640C500 680 476 860 520 915Q640 938 800 916T1080 930Q1110 990 1190 990T1316 960C1340 860 1318 700 1352 636Q1500 622 1690 640T2000 636C2030 760 1990 940 2040 1002Q2180 1020 2330 1002C2380 900 2330 720 2384 640Q2560 622 2750 638T3200 632';
function scenery() {
  const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const caves = ['shorecave', 'reefcave', 'empty', 'platcave', 'labyrinth'];
  const mount = (x, w, h) => `<path d="M${x - w} 176Q${x - w * .4} ${176 - h * .55} ${x - 12} ${176 - h}Q${x} ${170 - h} ${x + 12} ${176 - h}Q${x + w * .4} ${176 - h * .55} ${x + w} 176Z" fill="#a9cfe6"/><path d="M${x - w * .3} ${176 - h * .66}Q${x - 24} ${176 - h * .9} ${x - 12} ${176 - h}Q${x} ${170 - h} ${x + 12} ${176 - h}Q${x + 24} ${176 - h * .9} ${x + w * .3} ${176 - h * .66}l-${w * .12}-3l-${w * .1} 9l-${w * .12}-10l-${w * .1} 10Z" fill="#fff"/>`;
  const tree = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M-9 0Q-4-30-12-44Q-40-40-44-56Q-60-66-42-78Q-44-98-22-94Q-8-112 10-98Q34-104 38-82Q58-74 44-58Q36-40 12-44Q4-30 10 0Z"/>`;
  const bush = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M-60 6Q-66-20-44-24Q-42-48-18-44Q0-64 18-46Q42-50 44-24Q66-20 60 6Z"/>`;
  const curl = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0C-4-40-22-70 2-90C24-104 38-72 18-68C6-66 6-80 16-79" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const reeds = (x, y, c) => `<path d="M${x} ${y}q-3-20-12-28M${x} ${y}q0-24 2-38M${x} ${y}q4-18 14-26" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  /* sea plants, after the reef and kelp screenshots */
  const tube = (x, y, h, b, c, d) => `<path d="M${x} ${y}Q${x + b * .2} ${y - h * .5} ${x + b} ${y - h}" stroke="${c}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M${x} ${y}Q${x + b * .2} ${y - h * .5} ${x + b} ${y - h}" stroke="${d}" stroke-width="19" fill="none" stroke-dasharray="2.5 13"/><ellipse cx="${x + b}" cy="${y - h - 5}" rx="7" ry="4" fill="${d}"/>`;
  const twig = (x, y, k, c, w = 7) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 4Q-3-24 2-52M0-8Q-20-20-20-48M-19-32Q-30-38-32-54M1-24Q18-30 20-58M12-32Q28-34 34-50" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const blade = (x, y, h, c, i) => { const w = i % 2 ? 15 : -15; return `<path d="M${x - 8} ${y}C${x - 8 + w} ${y - h * .25} ${x - 8 - w} ${y - h * .5} ${x + w * .7} ${y - h}C${x + 8 - w * .6} ${y - h * .5} ${x + 9 + w} ${y - h * .25} ${x + 8} ${y}Z" fill="${c}"/>`; };
  const bulb = (x, y, h) => `<path d="M${x} ${y}V${y - h}" stroke="#7d8240" stroke-width="5"/><circle cx="${x}" cy="${y - h - 18}" r="40" fill="#ffff7a" opacity=".16"/><path d="M${x - 17} ${y - h - 18}C${x - 18} ${y - h - 46} ${x + 18} ${y - h - 46} ${x + 17} ${y - h - 18}Q${x + 14} ${y - h} ${x} ${y - h}T${x - 17} ${y - h - 18}Z" fill="#fdf84a"/><path d="M${x - 9} ${y - h - 22}q2-12 10-13" stroke="#fffde0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x - 16} ${y - h + 4}Q${x} ${y - h - 6} ${x + 16} ${y - h + 4}Q${x} ${y - h + 8} ${x - 16} ${y - h + 4}Z" fill="#8f9a4e"/>`;
  const roots = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0Q-6 26-18 40T-16 74M-10 30Q0 48-3 62M22 0Q26 30 38 44T36 84M30 34Q18 52 22 70" stroke="#6b625e" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return `<defs>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5580a6"/><stop offset=".28" stop-color="#3b5c82"/><stop offset=".62" stop-color="#253a5a"/><stop offset="1" stop-color="#121a2a"/></linearGradient>
    <linearGradient id="rockg" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#5f9a45"/><stop offset=".17" stop-color="#4b4d54"/><stop offset=".55" stop-color="#36373e"/><stop offset="1" stop-color="#202127"/></linearGradient></defs>
  <rect y="-90" width="3200" height="310" fill="#cfeeff"/>
  ${[[330, 150, 118], [1180, 170, 100], [1900, 190, 124], [2700, 170, 104]].map(m => mount(...m)).join('')}
  <path d="M0 96Q220 60 480 100T1000 104T1500 118T2100 112T2700 118T3200 104V200H0Z" fill="#b4d99a"/>
  ${[[470, 122, .62], [610, 124, .8], [1060, 126, .8], [1330, 136, .62], [1640, 136, .75], [2080, 132, .8], [2460, 138, .7], [2860, 134, .82], [3090, 130, .7]].map(t => tree(...t, '#7fb277')).join('')}
  <path d="M0 122Q260 104 520 134T1060 140T1620 146T2200 142T2760 146T3200 138V200H0Z" fill="#6fa758"/>
  ${[[560, 150, .8], [1010, 156, .9], [1480, 158, .7], [1980, 158, .9], [2350, 160, .7], [2980, 156, .9]].map(b => bush(...b, '#558f50')).join('')}
  ${arr(26, i => reeds(430 + i * 109, 172, i % 2 ? '#86bb62' : '#4f8a4c'))}
  <path id="wv" d="M0 170${arr(20, i => `q40 ${i % 2 ? 13 : -13} 80 0t80 0`)}V1120H0Z" fill="url(#water)"/>
  <path d="M470 770Q620 670 800 740T1100 750T1360 700V1000H470Z" fill="#1d2e4a" opacity=".55"/><path d="M2000 760Q2160 700 2380 780V1010H2000Z" fill="#17243b" opacity=".6"/>
  <g id="fogs"></g><path id="floor" d="${FLOOR}V1120H0Z" fill="url(#rockg)"/><g id="rocks"></g>
  <path d="M0 120C70 112 130 134 176 176Q196 214 200 262Q150 244 120 262T0 250Z" fill="#5f9a45"/><path d="M0 120C70 112 130 134 176 176L190 200Q120 158 0 150Z" fill="#7cc04e"/>
  ${curl(30, 122, 1, '#3c7a63')}${bush(22, 124, .7, '#3c7a63')}
  <g transform="translate(92 124)" fill="#3c7a63"><path d="M-36 2V-34L-46-32L0-74L46-32L36-34V2Z"/><path d="M-10 2v-24q10-12 20 0V2Z" fill="#5f9a7c"/></g>
  ${reeds(140, 136, '#4f8a4c')}${reeds(160, 148, '#86bb62')}
  ${caves.map((k, i) => `<path d="${blob(...R[k].x)}" fill="${['#141a28', '#17243a', '#0e1018', '#15171f', '#241820'][i]}"/><path d="${blob(...R[k].x)}" fill="none" stroke="#1c1d23" stroke-width="16" opacity=".7"/>`).join('')}
  ${roots(200, 742, 1)}${roots(330, 736, .8)}${roots(1780, 742, .8)}${roots(1900, 738, .9)}${roots(2480, 742, .9)}${roots(2620, 736, .7)}
  ${arr(7, i => `<circle cx="${2830 + i * 42}" cy="${1040 - i % 2 * 8}" r="20" fill="#ff6a1a" opacity=".2"/><path d="M${2818 + i * 42} 1050q12-${22 + i % 3 * 8} 24 0Z" fill="#ff8a2a"/>`)}
  ${arr(6, i => `<path d="M${1436 + i * 36} 1040l9-${34 + i % 3 * 16}l13 ${36 + i % 3 * 14}Z" fill="#93dcdd"/><path d="M${1445 + i * 36} ${1006 - i % 3 * 16}l13 ${36 + i % 3 * 14}l-9 0Z" fill="#c4f5f0"/>`)}
  ${tube(1376, 632, 92, -10, '#c03a62', '#8f2347')}${tube(1402, 634, 118, 8, '#d44e77', '#9c2c50')}${tube(1428, 634, 74, 16, '#b22f55', '#7f1c3d')}${twig(1452, 632, 1, '#d98a4a')}${twig(1590, 634, .9, '#e0b56a')}
  ${[0, 1, 2, 3, 4].map(i => `<path d="M${1626 + i * 5} 636Q${1612 + i * 12} 590 ${1602 + i * 20} ${560 - i % 2 * 22}" stroke="${i % 2 ? '#12a565' : '#0c8250'}" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('')}
  ${twig(1684, 640, 1, '#b8423c', 9)}
  <g transform="translate(1262 975)">${twig(0, 0, 1.7, '#c97aa8', 12)}${[[-52, -84], [-26, -94], [6, -96], [34, -100], [56, -84]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${22 - i % 2 * 4}" fill="${i % 2 ? '#f3a3cd' : '#e58abb'}"/>`).join('')}</g>
  ${arr(5, i => blade(290 + i * 34, 640, 70 + i % 3 * 26, i % 2 ? '#3d6b3f' : '#5a6b22', i))}${arr(4, i => blade(590 + i * 90, 922, 60 + i % 2 * 30, '#2f5038', i))}
  ${arr(13, i => blade(2776 + i * 33, 640, 210 + (i * 67) % 190, i % 3 ? '#2f6b3c' : '#43863f', i))}
  ${bulb(2800, 640, 120)}${bulb(3020, 640, 70)}${bulb(3130, 640, 160)}
  ${arr(8, i => blade(2760 + i * 56, 642, 120 + (i * 41) % 120, i % 2 ? '#3f7d47' : '#285a35', i + 1))}
  <g transform="translate(2190 1012)"><path d="M-96 6h192v-22h-192Z" fill="#5c6068"/><path d="M-78-16h156v-13h-156Z" fill="#8a8f98"/><path d="M-66-16l14-13h20l-14 13ZM-16-16l14-13h20l-14 13ZM34-16l14-13h20l-14 13Z" fill="#e2b62e"/><path d="M0-29v13" stroke="#2d3037" stroke-width="5"/></g>
  <path d="M120 152h112v9h-112ZM150 160v40h8v-40ZM210 161v60h8v-60Z" fill="#7a5a33"/><path d="M120 152h112v3h-112Z" fill="#a9824e"/>`;
}
function boulders() { // lumpy grey rocks along the seafloor and cave rims, as in the game
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', FLOOR); const len = p.getTotalLength(); let o = '';
  const rock = (x, y, r, c) => { const n = 9, a0 = rnd() * 6, pts = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283, q = r * (.84 + rnd() * .3); return [x + q * Math.cos(a), y + q * .9 * Math.sin(a)]; });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(v => v.toFixed(1)).join(' ');
    const d = `M${mid(pts[n - 1], pts[0])}` + pts.map((q, i) => `Q${q.map(v => v.toFixed(1)).join(' ')} ${mid(q, pts[(i + 1) % n])}`).join('') + 'Z';
    return `<path d="${d}" fill="${c[0]}"/><path d="${d}" fill="${c[1]}" transform="translate(${(x * .3 - 3).toFixed(1)} ${(y * .3 - 5).toFixed(1)}) scale(.7)"/>`; };
  for (let l = 300; l < len; l += 38) { const q = p.getPointAtLength(l), t = q.y > 760 ? ['#2c2e35', '#383a42'] : ['#43454c', '#55575f']; if (q.x > 188) o += rock(q.x, q.y + 16, 26 + rnd() * 14, t); }
  for (let i = 0; i < 90; i++) { const x = 20 + rnd() * 3160, y = 690 + rnd() * 400; if (!(x > 450 && x < 1370) && !(x > 1985 && x < 2400) || y > 1040) o += rock(x, y, 28 + rnd() * 34, ['#2b2c33', '#303239']); }
  $('rocks').innerHTML = o;
}
const cat = `<g id="boat">
  <path d="M640 128H742Q756 128 764 118L776 108H926Q916 168 862 198Q850 204 830 204H648Q612 200 604 152Z" fill="#6b4204"/><path d="M604 152Q700 176 906 142Q890 178 862 198Q850 204 830 204H648Q612 200 604 152Z" fill="#573503"/>
  <path d="M612 128V96Q612 90 620 90H704L722 128Z" fill="#7d5412"/><path d="M606 96Q606 86 616 86H708L716 97Z" fill="#f4c678"/><path d="M622 100H660V124H622ZM668 100H698L709 124H668Z" fill="#4b3a26"/><path d="M630 122l14-20h8l-14 20ZM676 122l14-20h7l-14 20Z" fill="#8d7657"/>
  <path d="M598 126H740Q752 126 760 116L770 106Q774 102 780 102H934L920 114H784L770 126Q760 138 746 138H604Z" fill="#f8cb80"/>
  <g id="puss"><path d="M784 102Q764 96 762 72Q760 60 756 52Q776 58 778 78Q780 88 790 92Z" fill="#fbe3b8"/><path d="M756 52Q776 58 777 74Q768 62 756 52Z" fill="#f0a24a"/>
  <path d="M784 102Q782 74 802 72H822Q838 78 838 102Z" fill="#fff"/><path d="M784 102Q782 86 790 78Q792 94 806 102Z" fill="#efe6d4"/>
  <path d="M782 26L778-4L802 14ZM838 26L842-4L818 14Z" fill="#fff"/><path d="M778-4L780 12L792 6ZM842-4L840 12L828 6Z" fill="#f0a24a"/>
  <path d="M776 44C774 6 846 6 844 44C846 82 774 82 776 44Z" fill="#fff"/><path d="M776 44Q776 66 798 71Q786 60 786 40Z" fill="#efe6d4"/>
  <ellipse cx="816" cy="57" rx="15" ry="6" fill="#fde2bd"/>
  <g class="e0"><ellipse cx="803" cy="45" rx="6.5" ry="9" fill="#2a1d14"/><ellipse cx="830" cy="45" rx="6.5" ry="9" fill="#2a1d14"/><circle cx="805" cy="41" r="2.6" fill="#fff"/><circle cx="832" cy="41" r="2.6" fill="#fff"/><path d="M803 53q3 0 4-4M830 53q3 0 4-4" stroke="#b5702c" stroke-width="2" fill="none"/></g>
  <g class="e1"><ellipse cx="803" cy="48" rx="6" ry="7" fill="#2a1d14"/><ellipse cx="830" cy="48" rx="6" ry="7" fill="#2a1d14"/><path d="M793 41L808 35M840 41L825 35M811 62q5-6 11 0" stroke="#2a1d14" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="e2"><path d="M796 48q7-10 14 0M823 48q7-10 14 0M809 56q7 8 14 0" stroke="#2a1d14" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
  <path d="M768 25Q810 8 852 25Q850 32 810 28Q770 32 768 25Z" fill="#cdb98f"/><path d="M782 22Q786-4 810-4T838 22Q810 14 782 22Z" fill="#e0cfa6"/><path d="M783 19Q810 10 837 19L838 24Q810 15 782 24Z" fill="#8a6a42"/><circle cx="810" cy="-4" r="4" fill="#cdb98f"/></g>
  <g id="rod"><path d="M836 88Q866 58 918 50" stroke="#d9c79a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M828 94L850 74" stroke="#6b4a2c" stroke-width="9" stroke-linecap="round"/><circle cx="852" cy="84" r="7" fill="#d3a93a" stroke="#8a6a1e" stroke-width="2.5"/><path d="M812 88L832 92" stroke="#fff" stroke-width="15" stroke-linecap="round"/><circle cx="836" cy="92" r="7.5" fill="#f0a24a"/></g></g>`;
$('map').innerHTML = scenery() + '<g id="cfogs"></g><g id="links"></g><g id="lines"></g><g id="names"></g><g id="boatpos"><g id="face">' + cat.replace('<g id="boat">', '<g id="hull"><g class="wake" fill="#e4f1fb"><path d="M596 206q-30-16-64 0q34 10 64 0Z"/><path d="M548 212q-22-12-50 0q28 8 50 0Z"/><path d="M900 206q30-22 48 0q-22 9-48 0Z"/></g>') + '</g></g><g id="shoal"></g><g id="bub"></g>';
boulders();
$('fogs').innerHTML = Object.entries(R).filter(([, r]) => !r.b.c).flatMap(([k, r]) => Object.entries(r.b).map(([d, [y0, y1]]) => {
  const top = y0 === 200 ? 174 : y0, last = y1 === Math.max(...Object.values(r.b).flat());
  return `<rect class="fog" data-b="${k + d}" x="${r.x[0]}" y="${top}" width="${r.x[1] - r.x[0]}" height="${(last ? 1110 : y1) - top}"/>`;
})).join('');
$('cfogs').innerHTML = Object.entries(R).filter(([, r]) => r.b.c).map(([k, r]) => `<path class="fog" data-b="${k}c" d="${blob(...r.x)}"/>`).join('');
$('names').innerHTML = Object.values(R).map(r => `<text class="rn" x="${(r.x[0] + r.x[1]) / 2}" y="${r.b.c ? 1098 : 236}">${r.n}</text>`).join('');

/* ---------- the boat ---------- */
let left = false;
const tip = () => left ? boatX - 237 : boatX; // the rod tip, on either side of the boat
function setBoat(x, tilt = 0) {
  boatX = x;
  $('boatpos').setAttribute('transform', `translate(${(x - 918 * .8).toFixed(1)} 40.8) scale(.8) rotate(${tilt} 770 204)`);
  $('face').setAttribute('transform', left ? 'translate(1540 0) scale(-1 1)' : '');
  const t = [tip(), TIP_Y];
  document.querySelectorAll('.link').forEach(p => { const fx = +p.dataset.x; p.setAttribute('d', `M${t}Q${(t[0] + fx) / 2} ${Math.abs(t[0] - fx) < 60 ? 120 : 176} ${fx} ${SURF}`); });
  $('bub').setAttribute('transform', `translate(${x} 0)`);
}
function mood(m) { $('boatpos').classList.remove('sad', 'joy'); if (m) { void $('boatpos').getBoundingClientRect(); $('boatpos').classList.add(m); } }
function bubble(t) {
  const b = $('bub'); if (!t) { b.innerHTML = ''; return; }
  b.innerHTML = '<path/><text y="-31"></text>'; const tx = b.querySelector('text'); tx.textContent = t;
  const w = tx.getComputedTextLength() + 44, flip = boatX - 30 + w > 3180, x0 = flip ? -140 - w : -34, x1 = x0 + w; tx.setAttribute('x', x0 + 22);
  const tail = flip ? `L${x1 - 14} -12L${x1 + 14} 28L${x1 - 44} -12` : `L${x0 + 44} -12L${x0 - 16} 28L${x0 + 14} -12`;
  b.querySelector('path').setAttribute('d', `M${x0 + 12} -72H${x1 - 12}Q${x1} -72 ${x1} -60V-24Q${x1} -12 ${x1 - 12} -12${tail}H${x0 + 12}Q${x0} -12 ${x0} -24V-60Q${x0} -72 ${x0 + 12} -72Z`);
}
const wait = ms => new Promise(r => setTimeout(r, calm() ? Math.min(ms, 60) : ms));
const scale = () => $('map').getBoundingClientRect().width / 3200;
function camera(x, jump, ease = .14) { const s = $('sea'), to = Math.max(0, Math.min(s.scrollWidth - s.clientWidth, x * scale() - s.clientWidth / 2)); s.scrollLeft = jump || calm() ? to : s.scrollLeft + (to - s.scrollLeft) * ease; }
const focusOn = x => $('sea').scrollTo({ left: x * scale() - $('sea').clientWidth / 2, behavior: calm() ? 'instant' : 'smooth' });
/* sails to x and resolves true, or false if a newer guess took over */
function sail(x, me, quick) {
  const from = boatX, d = Math.abs(x - from), ms = calm() ? 1 : d < 4 ? 250 : Math.min(quick ? 1500 : 2600, (quick ? 350 : 600) + d * (quick ? .7 : 1.05)); let t0;
  left = x < from - 4 && !calm(); $('boatpos').classList.add('moving'); if (d > 4) Sound.engine(ms / 1000);
  return new Promise(done => { const step = t => {
    if (me !== run) return done(false); t0 ??= t; const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    if (p === 1) { left = false; $('boatpos').classList.remove('moving'); setBoat(x); camera(x + 60, true, 1); return done(true); }
    setBoat(from + (x - from) * e, (d > 4 ? -2.4 : 0) * Math.sin(p * Math.PI) * (left ? -1 : 1)); camera(boatX + 60, false, .16); requestAnimationFrame(step);
  }; requestAnimationFrame(step); });
}

/* ---------- drawing the lines ---------- */
function drawMap(latest) {
  const T = target(), end = over(), k = end ? 4 : known(), segs = new Map(), fishAt = [], stack = {}, out = ruledOut();
  const all = S.g.filter(n => latest || n !== hold).map(n => byName.get(n)); if (end && !all.includes(T)) all.push(T);
  const spot = f => { const key = path(f)[2], i = stack[key] = (stack[key] ?? -1) + 1, n = node(f, 3);
    const room = R[f.region].b[f.depth][1] - n[1] - 20, step = Math.min(46, room / 3); return [n[0] + (i % 2 ? 26 : -8) + (i > 2 ? 8 : 0), n[1] + 38 + i * step * .8]; };
  const add = (f, i, to, hit, isNew) => { const key = path(f)[i], old = segs.get(key); if (old) { old.hit ||= hit; return; } segs.set(key, { d: curve(node(f, i), to, i, f), hit, isNew, i }); };
  for (const f of all) {
    const pending = f.name === hold, sh = pending ? 0 : Math.min(k, shared(f, T)), at = spot(f);
    for (let i = 1; i < 4; i++) add(f, i, i === 3 ? at : node(f, i + 1), i < sh, f === latest);
    fishAt.push([f, at, f === latest]);
  }
  for (let i = 1; i < Math.min(k, 3); i++) add(T, i, node(T, i + 1), true, false);
  let o = '';
  for (const s of [...segs.values()].sort((a, b) => a.hit - b.hit)) o += `<path class="ln${s.hit ? ' hit' : ''}${s.isNew ? ' new' : ''}" ${s.isNew ? `pathLength="1" style="animation-delay:${.3 + s.i * .28}s;animation-duration:.32s"` : ''} d="${s.d}"/>`;
  const dots = new Set(), regs = new Set([...all.map(f => f.region), ...(k ? [T.region] : [])]);
  for (const f of [...all, ...(k ? [T] : [])]) for (let i = 2; i <= 3; i++) {
    const key = path(f)[i - 1], gold = key === path(T)[i - 1] && k >= i; if (dots.has(key) || (f === T && !end && !gold)) continue; dots.add(key);
    const [x, y] = node(f, i); o += `<circle cx="${x}" cy="${y}" r="${gold ? 9 : 6}" fill="${gold ? '#fdf46a' : '#fff'}" stroke="#15202f" stroke-width="3"/>`;
  }
  for (const r of regs) { const gold = k && r === T.region; o += `<g transform="translate(${R[r].fx} ${SURF})"><circle r="15" fill="#fff"/><path d="M-15 0A15 15 0 0 1 15 0Z" fill="${gold ? '#fdd835' : out.has(r) ? '#7a7d86' : '#e8503a'}"/><circle r="15" fill="none" stroke="#15202f" stroke-width="3"/></g>`; }
  $('lines').innerHTML = o;
  $('links').innerHTML = [...regs].map(r => `<path class="link${k && r === T.region ? ' hit' : ''}" data-x="${R[r].fx}"/>`).join(''); setBoat(boatX);
  let q = '';
  if (!end && k) { // once the region is known, the mystery fish hangs from the end of the gold line
    const [nx, ny] = node(T, k), r = R[T.region], b = r.b[T.depth];
    const [x, yy] = k === 1 ? [nx + 6, 330] : [k === 3 && 'LH'.includes(T.size) ? r.x[0] + 42 : r.x[1] - 42, Math.min(b[1] - 44, ny + 90)];
    q = `<path d="M${nx} ${ny}Q${(nx + x) / 2} ${yy} ${x} ${yy - 14}" class="ln hit" stroke-dasharray="4 12"/><g transform="translate(${x} ${yy})"><circle r="50" fill="#fdf46a" opacity=".3"/><g>${drawFish(byName.get('Snobfish'), { shadow: 1 })}</g><text y="13" x="3" text-anchor="middle" font-size="40" fill="#fdf46a">?</text></g>`;
  }
  $('shoal').innerHTML = q + fishAt.map(([f, [x, y], n]) => { const win = end && f === T;
    return `<g class="sp${n || win ? ' last' : ''}" tabindex="0" role="img" aria-label="${f.name}, ${R[f.region].n}, ${DEPTH[f.depth]}, ${SIZE[f.size]}" transform="translate(${x} ${y})"><g class="${n ? 'pop' : ''}" style="animation-delay:1.35s">${win ? '<circle r="74" fill="#fdf46a" opacity=".45"/>' : ''}<g transform="scale(${SCALE[f.size]})">${drawFish(f)}</g><text class="nm" y="${-36 * SCALE[f.size] - 8}">${f.name}</text></g></g>`; }).join('');
  const ok = new Set(FISH.filter(c => !out.has(c.region) && fits(c, k)).map(c => c.region + c.depth)); // darken what is ruled out
  document.querySelectorAll('.fog').forEach(e => e.classList.toggle('on', !ok.has(e.dataset.b)));
}
let hold = ''; // the guess being played out
function fits(c, k) { const T = target(); return shared(c, T) >= k && S.g.every(n => n === hold || shared(byName.get(n), c) === shared(byName.get(n), T)); }

/* ---------- guesses by region ---------- */
function drawGroups() {
  const T = target(), box = $('caught'), gs = S.g.filter(n => n !== hold), out = ruledOut();
  if (!gs.length && !out.size) { box.innerHTML = `<p class="how">Guess a fish and the cat sails to its home to cast. If the mystery fish lives there too, the boat stays. If not, it comes back to shore.</p>`; return; }
  const m = new Map(); for (const n of gs) { const f = byName.get(n); (m.get(f.region) ?? m.set(f.region, []).get(f.region)).push(f); }
  const hinted = [...out].filter(r => !m.has(r)).map(r => R[r].n);
  box.innerHTML = '<h2 style="margin-bottom:12px">Your guesses by region</h2>' + (hinted.length ? `<p>Ruled out by hints: ${hinted.join(', ')}.</p>` : '') + '<div class="groups">' + [...m].sort((a, b) => (b[0] === T.region) - (a[0] === T.region)).map(([r, fs]) => {
    const hit = r === T.region;
    return `<section class="grp ${hit ? 'hit' : ''}"><h3>${R[r].n}</h3><p>${hit ? 'Right region' : 'Not from here'}</p>` +
      fs.sort((x, y) => shared(y, T) - shared(x, T) || 'SMLH'.indexOf(x.size) - 'SMLH'.indexOf(y.size)).map(f => { const s = shared(f, T);
        return `<div class="row">${fishSvg(f, 58)}<div><b>${f.name}</b><div class="tags"><span class="${s >= 2 ? 'y' : s === 1 ? 'n' : ''}">${DEPTH[f.depth]}</span><span class="${s >= 3 ? 'y' : s === 2 ? 'n' : ''}">${SIZE[f.size]}</span></div></div></div>`; }).join('') + '</section>';
  }).join('') + '</div>';
}

/* ---------- result ---------- */
const casts = () => `${used()} cast${used() === 1 ? '' : 's'}`;
const facts = () => { const T = target(); return `<dl>${[['Size', SIZE[T.size]], ['Value', T.value ? '$' + T.value.toLocaleString('en-US') : 'Unknown'], ['Rarity', T.rarity || 'Unknown'], ['Region', R[T.region].n], ['Depth', DEPTH[T.depth]], ['Your casts', used()]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; };
const streaks = () => S.mode === 'daily' ? `<p class="stats"><span>Played ${stats.played}</span><span>Caught ${stats.won}</span><span>Streak ${stats.streak}</span><span>Best ${stats.best}</span></p>` : '';
const acts = close => `<div class="acts"><button type="button" data-share>Copy result</button><button type="button" data-again>${S.mode === 'daily' ? 'Go free fishing' : 'New fish'}</button>${close ? '<button type="button" data-x>Close</button>' : '<button type="button" data-card>Show fish card</button>'}</div>`;
function popup() {
  if (!over() || $('win').open) return; const T = target(), won = S.over === 'won';
  $('win').innerHTML = `<div class="shine"><svg viewBox="-76 -58 152 116" aria-hidden="true">${drawFish(T)}</svg></div><div class="wb"><p><b>${won ? 'You guessed correctly!' : 'This one got away. It was'}</b></p><h2>${T.name}</h2><p>${T.note}</p>${facts()}${S.hints ? `<p>${S.hints * HINT} of those casts went on hints.</p>` : ''}${nextUp()}${acts(true)}</div>`;
  clock(); $('win').showModal(); if (won) Sound.win();
}
const nextUp = () => S.mode === 'daily' ? '<p class="next">Next daily fish in <b data-next></b></p>' : '';
function drawEnd() {
  const e = $('end'), T = target(); e.hidden = !over(); if (!over()) return;
  e.innerHTML = `<svg viewBox="-68 -52 136 104" aria-hidden="true">${drawFish(T)}</svg><div><h2>${T.name}</h2><p><b>${S.over === 'won' ? `Caught in ${casts()}.` : 'This one got away.'}</b> ${T.note}</p>${streaks()}${nextUp()}${acts(false)}</div>`; clock();
}
document.addEventListener('click', async e => { const b = e.target.closest?.('[data-share],[data-again],[data-card]'); if (!b) return;
  if ('card' in b.dataset) return popup();
  if ('again' in b.dataset) { $('win').close(); return open('free', S.mode === 'free' || load('cgg2-free', {})?.over); }
  const sq = S.log.map(x => typeof x === 'string' ? ['⬛', '🟨', '🟧', '🟥', '🐟'][shared(byName.get(x), target())] : '💡').join('');
  try { await navigator.clipboard.writeText(`Cat Goes Guessing, ${S.mode === 'daily' ? 'daily fish' : 'free fishing'}\n${S.over === 'won' ? `Caught in ${casts()}` : 'It got away'} 🎣\n${sq}`); b.textContent = 'Copied'; } catch { b.textContent = "Couldn't copy"; }
});
function render(latest) {
  const n = Math.max(0, MAX - used()), end = over();
  $('left').textContent = end ? (end === 'won' ? 'Caught!' : 'It got away') : `${n} cast${n === 1 ? '' : 's'} left`;
  $('mDaily').setAttribute('aria-pressed', mode === 'daily'); $('mFree').setAttribute('aria-pressed', mode === 'free');
  for (const i of ['guess', 'cast', 'give']) $(i).disabled = !!S.over;
  $('hint').disabled = !!S.over || !canHint();
  drawMap(latest); drawGroups(); drawEnd();
}
function finish(how) {
  S.over = how;
  if (S.mode === 'daily' && stats.last !== S.day) {
    stats.played++; if (how === 'won') { stats.won++; stats.streak = stats.last === S.day - 1 ? stats.streak + 1 : 1; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
    stats.last = S.day; save('cgg-stats', stats);
  }
}
/* jump to the end of whatever the boat is doing */
function settle() { run++; busy = false; left = false; hold = ''; seen = S.log.length; $('boatpos').classList.remove('moving'); $('map').classList.remove('casting'); mood(''); setBoat(home()); render(); }

const NOPE = ['Not from around here!', 'Nope, wrong spot!', "It doesn't live here.", 'Nothing here. Hmm.'];
async function guess(f) {
  if (S.over) return;
  if (busy) settle();
  if (S.mode === 'daily' && S.day !== today()) { open('daily'); say('A new day, so there is a new mystery fish.'); return; }
  if (S.g.includes(f.name)) { say(`You already tried ${f.name}.`); return; }
  const T = target(), s = shared(f, T), had = known(), r = R[f.region], me = ++run;
  S.g.push(f.name); S.log.push(f.name); hold = f.name; busy = true;
  if (f === T) finish('won'); else if (used() >= MAX) finish('lost');
  persist(); $('guess').value = ''; suggest(); render(); mood(''); bubble(''); say(`Sailing out to look for ${f.name}...`);
  $('sea').scrollIntoView({ block: 'nearest' });
  if (!await sail(r.fx, me)) return;
  const m = $('map'); m.classList.remove('casting'); void m.getBoundingClientRect(); m.classList.add('casting'); Sound.cast();
  drawMap(f); setTimeout(() => { if (me === run) focusOn((r.x[0] + r.x[1]) / 2); }, 300);
  await wait(1900); if (me !== run) return;
  seen = S.log.length; hold = ''; render(); // now the cat reacts
  const last = S.over === 'lost' ? ` Out of casts. It was ${T.name}.` : '';
  if (f === T) { mood('joy'); bubble('We got it!'); say(`It's ${f.name}! You caught it.`); }
  else if (s) { mood('joy'); Sound.yes(); bubble(['', 'Right region, wrong depth!', 'Right depth, wrong size!', 'So close! Same size too.'][s]); say((had ? '' : `The fish lives in this region: ${r.n}. `) + ['', 'It lives at a different depth.', `The depth is right, but it isn't ${SIZE[f.size].toLowerCase()}.`, 'Same region, depth and size. Just a different fish.'][s] + last); }
  else { mood('sad'); Sound.nope(); bubble(NOPE[S.g.length % NOPE.length]); say(`The mystery fish isn't from ${r.n}.${last}`); }
  await wait(1500); if (me !== run) return;
  if (S.over) { busy = false; if (S.over === 'lost') focusOn(node(T, 1)[0]); popup(); return; }
  if (!s) { if (!await sail(home(), me, true)) return; mood(''); bubble(had ? 'Back to our spot.' : 'Where to next?'); }
  busy = false;
}
const wrongLeft = () => { const o = ruledOut(); return Object.keys(R).filter(r => r !== target().region && !o.has(r)); };
const canHint = () => MAX - used() > HINT && (known() ? known() < 3 : wrongLeft().length > 1);

/* ---------- input ---------- */
let opts = [], sel = 0;
function suggest() {
  const v = norm($('guess').value), rank = f => norm(f.name).startsWith(v) ? 0 : 1;
  opts = v ? FISH.filter(f => norm(f.name).includes(v) && !S.g.includes(f.name)).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)).slice(0, 8) : []; sel = 0; showOpts();
}
function showOpts() {
  $('list').innerHTML = opts.map((f, i) => `<li role="option" id="o${i}" aria-selected="${i === sel}">${fishSvg(f, 46)}<span>${f.name}</span></li>`).join('');
  $('guess').setAttribute('aria-expanded', !!opts.length); opts.length ? $('guess').setAttribute('aria-activedescendant', 'o' + sel) : $('guess').removeAttribute('aria-activedescendant');
  $('o' + sel)?.scrollIntoView({ block: 'nearest' });
}
$('guess').addEventListener('input', suggest);
$('guess').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && opts.length) { e.preventDefault(); sel = (sel + 1) % opts.length; showOpts(); }
  if (e.key === 'ArrowUp' && opts.length) { e.preventDefault(); sel = (sel + opts.length - 1) % opts.length; showOpts(); }
  if (e.key === 'Escape') { opts = []; showOpts(); }
});
$('list').addEventListener('pointerdown', e => e.preventDefault());
$('list').addEventListener('click', e => { const li = e.target.closest('li'); if (li) guess(opts[+li.id.slice(1)]); });
$('guess').addEventListener('blur', () => { $('list').innerHTML = ''; $('guess').setAttribute('aria-expanded', 'false'); });
$('guess').addEventListener('focus', suggest);
$('f').addEventListener('submit', e => { e.preventDefault(); const v = norm($('guess').value);
  const f = opts[sel] ?? FISH.find(x => norm(x.name) === v);
  f ? guess(f) : say(v ? "That fish isn't in the log. Pick one from the list." : 'Type a fish first, or pick one from the fish log.'); });
$('hint').onclick = () => {
  if (busy) settle(); if (S.over || !canHint()) return; const T = target(), k = known();
  if (!k) { const w = wrongLeft(); for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } S.log.push({ out: w.slice(0, Math.floor(w.length / 2)) }); }
  else S.log.push({ lv: 1 });
  S.hints++; seen = S.log.length; persist(); render(); mood('');
  const n = known(), t = !k ? 'I crossed some places off.' : n === 2 ? `Try this depth: ${DEPTH[T.depth].toLowerCase()}.` : `It's a ${SIZE[T.size].toLowerCase()} fish.`;
  bubble(t); say('Hint: ' + (!k ? 'the regions that went dark are ruled out.' : n === 2 ? `the depth is "${DEPTH[T.depth]}".` : `it is a ${SIZE[T.size].toLowerCase()} fish.`)); focusOn(boatX + 60);
};
let sure = 0;
$('give').onclick = () => { if (!sure) { $('give').textContent = 'Sure? Give up'; sure = setTimeout(() => { sure = 0; $('give').textContent = 'Give up'; }, 3000); return; }
  clearTimeout(sure); sure = 0; $('give').textContent = 'Give up'; settle(); finish('lost'); persist(); render(); say(`It was ${target().name}.`); focusOn(node(target(), 1)[0]); setTimeout(popup, 900); };
$('mDaily').onclick = () => open('daily'); $('mFree').onclick = () => open('free');
$('zoom').onclick = () => { const on = $('stage').classList.toggle('whole'); $('zoom').textContent = on ? 'Zoom in' : 'Whole ocean'; $('zoom').setAttribute('aria-pressed', on); if (!on) focusOn(boatX, false); };
$('openHow').onclick = () => $('how').showModal();
$('openLog').onclick = () => {
  $('logb').innerHTML = '<p>All ' + FISH.length + ' fish, by region. Pick one to guess it.</p>' + Object.entries(R).map(([k, r]) => `<h3>${r.n}</h3><div class="fishes">` + FISH.filter(f => f.region === k).map(f => `<button type="button" data-n="${f.name}" class="${S.g.includes(f.name) ? 'used' : ''}" ${S.over || S.g.includes(f.name) ? 'disabled' : ''}>${fishSvg(f, 46)}<span>${f.name}<br><small>${SIZE[f.size]}</small></span></button>`).join('') + '</div>').join('');
  $('log').showModal(); };
$('logb').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { $('log').close(); guess(byName.get(b.dataset.n)); } });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.matches('[data-x]')) d.close(); }));
{ let x0 = null, l0; const s = $('sea'); // drag to pan with a mouse; touch scrolls natively
  s.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x0 = e.clientX; l0 = s.scrollLeft; s.classList.add('drag'); } });
  addEventListener('pointermove', e => { if (x0 !== null) s.scrollLeft = l0 - (e.clientX - x0); });
  addEventListener('pointerup', () => { x0 = null; s.classList.remove('drag'); }); }
$('sound').onclick = () => { Sound.set(!Sound.on); label(); };
const label = () => { $('sound').textContent = Sound.on ? 'Music on' : 'Music off'; $('sound').setAttribute('aria-pressed', Sound.on); };
label();
open(mode === 'free' ? 'free' : 'daily');
clock(); setInterval(clock, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) clock(); });
}
