/* Draws every fish as flat shapes, from the look codes in fish.js. Fish face left, as in the game.
   tail:   f fork, F long fork, r round fan, c crescent, w flowing, p pointed, s small paddle
   dorsal: t triangle, l long and low, k spiky, r round, h tall, v swept back, T tall above and below,
           M thin crescent, F frilled, Q wavy edge, K flames, R crystals, n none
   eye:    size, then o ringed, d plain, s sleepy, a angry, m masked, w white, r red, h happy, n special or none
   pat:    s stripes, S broad bands, d spots, D a few big spots, i side dots, l long stripes, b belly,
           h head colour, H half and half, m mask, z swirl, c crest, o glow rings
   ex:     C closed mouth, J open jaw, L lips, W wide smile, E underbite, t teeth, j jagged jaw, P tube snout, P1 short snout,
           U bill, U1 beak, u horn, y lure, K spines all round, e whiskers, m hat, c crown, q armoured head, S soda can,
           N hammer head, V big belly fin, F frilled side fin, g glow, x see-through, k fringe, Y ray, Z shrimp, D dragon */
let artId = 0;
const INK = '#3b3b3f';
const mix = (hex, to, t) => { const p = h => (h = h.slice(1), h.length === 3 ? [...h].map(c => parseInt(c + c, 16)) : [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))); const a = p(hex), b = p(to); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function drawFish(f, opt = {}) {
  const sil = opt.shadow, c = x => sil ? '#0a1420' : x, c1 = c(f.c1), c2 = c(f.c2), c3 = c(f.c3);
  const has = k => f.ex.includes(k), id = 'k' + (artId++), l = f.L / 2, h = f.H / 2, X = l * .92; // facing right, flipped at the end
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`, C = (x, y, r, fill, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}"/>`;
  let back = '', body, front = '', o = '';
  const dark = c(mix(f.c1, '#1c1c28', .22)), lite = c(mix(f.c1, '#ffffff', .22)), fdark = c(mix(f.c2, '#1c1c28', .16));
  const blunt = f.H / f.L > .58 || has('W') || has('J') && f.H / f.L > .5;
  /* tail */
  const t = -l + 5, s = Math.max(13, Math.min(24, h * .95));
  back += { f: P(`M${t} -4Q${t - 12} -${s * .5} ${t - 23} -${s}Q${t - 14} 0 ${t - 23} ${s}Q${t - 12} ${s * .5} ${t} 4Z`, c2),
    F: P(`M${t} -3Q${t - 10} -${s * .7} ${t - 34} -${s * 1.25}Q${t - 24} -${s * .3} ${t - 9} 0Q${t - 24} ${s * .3} ${t - 34} ${s * 1.25}Q${t - 10} ${s * .7} ${t} 3Z`, c2),
    r: P(`M${t + 2} -4C${t - 10} -${s} ${t - 27} -${s} ${t - 25} 0C${t - 27} ${s} ${t - 10} ${s} ${t + 2} 4Z`, c2),
    c: P(`M${t + 3} -3Q${t - 10} -${s * .4} ${t - 19} -${s * 1.3}Q${t - 13} 0 ${t - 19} ${s * 1.3}Q${t - 10} ${s * .4} ${t + 3} 3Z`, c2),
    w: P(`M${t + 3} -4C${t - 10} -${s} ${t - 26} -${s * .7} ${t - 38} -${s * 1.05}Q${t - 30} -${s * .5} ${t - 33} -2Q${t - 27} 2 ${t - 37} ${s * .8}C${t - 24} ${s * .6} ${t - 12} ${s} ${t + 3} 4Z`, c2),
    p: P(`M${t + 8} -7Q${t - 12} -8 ${t - 28} 1Q${t - 12} 9 ${t + 8} 6Z`, c2),
    s: P(`M${t + 2} -3Q${t - 6} -11 ${t - 13} -8Q${t - 10} 0 ${t - 13} 8Q${t - 6} 11 ${t + 2} 3Z`, c2) }[f.tail];
  /* fins behind the body */
  const T = -h * .74, spikes = (n, a, b, len, y) => Array.from({ length: n }, (_, i) => { const x = a + (b - a) * i / n, w = (b - a) / n; const k = Math.sin((i + .7) / n * 3); return `L${(x + w * .15).toFixed(1)} ${(y - len * (.5 + .5 * k)).toFixed(1)}L${(x + w).toFixed(1)} ${(y - len * .25 * k).toFixed(1)}`; }).join('');
  const D = f.dorsal, anal = P(`M${-l * .15} ${h * .5}Q${-l * .5} ${h * 1.3} ${-l * .62} ${h * 1.12}Q${-l * .5} ${h * .7} ${-l * .6} ${h * .25}Z`, c2);
  if (D === 't') back += P(`M${l * .25} ${T}Q0 ${T - 9} ${-l * .3} ${T - 19}Q${-l * .22} ${T} ${-l * .42} ${T + 6}Z`, c2) + anal;
  if (D === 'l') back += P(`M${l * .42} ${T + 3}C${l * .2} ${T - 15} ${-l * .45} ${T - 13} ${-l * .72} ${T - 3}L${-l * .6} ${T + h * .5}Z`, c2) + anal;
  if (D === 'r') back += P(`M${l * .3} ${T}C${l * .2} ${T - 18} ${-l * .3} ${T - 17} ${-l * .36} ${T + 6}Z`, c2) + anal;
  if (D === 'h') back += P(`M${l * .32} ${T + 2}Q${l * .05} ${T - 23} ${-l * .5} ${T - 23}Q${-l * .28} ${T - 8} ${-l * .5} ${T + 9}Z`, c2) + anal;
  if (D === 'v') back += P(`M${l * .35} ${T + 4}C${l * .1} ${T - 20} ${-l * .5} ${T - 21} ${-l * 1.02} ${T - 17}Q${-l * .6} ${T - 5} ${-l * .3} ${T + 8}Z`, c2) + anal;
  if (D === 'k') back += P(`M${l * .45} ${T + 5}${spikes(6, l * .45, -l * .78, 19, T + 3)}L${-l * .4} ${T + 12}Z`, c2) + P(`M${-l * .1} ${h * .5}L${-l * .3} ${h * 1.2}L${-l * .38} ${h * .95}L${-l * .56} ${h * 1.12}L${-l * .6} ${h * .3}Z`, c2);
  if (D === 'T') back += P(`M${l * .5} ${T + 4}Q${l * .1} ${T - 18} ${-l * .75} ${T - 16}Q${-l * .5} 0 ${-l * .75} ${-T + 16}Q${l * .1} ${-T + 18} ${l * .5} ${-T - 4}Z`, c2);
  if (D === 'M') back += P(`M${l * .5} -12Q${l * .1} -36 ${-l * 1.5} -42Q${-l * .7} -20 ${-l * .7} 0Q${-l * .7} 20 ${-l * 1.5} 42Q${l * .1} 36 ${l * .5} 12Z`, c2);
  if (D === 'F') back += [0, 1, 2, 3, 4].map(i => { const x = l * .45 - i * l * .26; return P(`M${x + 5} ${T + 5}Q${x + 1} ${T - 12} ${x - 13} ${T - 19 + i * 2}Q${x - 8} ${T - 4} ${x - 6} ${T + 9}Z`, i % 2 ? fdark : c2); }).join('') + anal;
  if (D === 'Q') back += P(`M${l * .6} -5Q${l * .4} -17 ${l * .15} -10Q0 -18 ${-l * .2} -10Q${-l * .4} -16 ${-l * .7} -7L${-l * .7} 7Q${-l * .4} 16 ${-l * .2} 10Q0 18 ${l * .15} 10Q${l * .4} 17 ${l * .6} 5Z`, c2);
  if (D === 'K') back += Array.from({ length: 11 }, (_, i) => { const x = l * .55 - i * 8.5, y = i % 2 ? -8 : 6, u = i % 2 ? -1 : 1; return P(`M${x + 9} ${y}Q${x - 3} ${y + u * 13} ${x - 23} ${y + u * 22}Q${x - 12} ${y + u * 7} ${x - 9} ${y}Z`, i % 3 ? c2 : fdark); }).join('');
  if (D === 'R') back += P(`M4 ${T + 4}L10 ${T - 13}L-4 ${T - 20}L-14 ${T - 9}L-26 ${T - 10}L-31 ${T + 7}L-20 ${T + 24}Z`, c2) + P(`M4 ${T + 4}L-4 ${T - 20}L-14 ${T - 9}L-12 ${T + 8}Z`, c3, 'opacity=".75"') + anal;
  if (has('K')) back += Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283, q = (r, b) => `${(r * l * 1.02 * Math.cos(b)).toFixed(1)} ${(r * h * Math.sin(b)).toFixed(1)}`; return P(`M${q(.9, a - .12)}L${q(1.28, a)}L${q(.9, a + .12)}Z`, c(f.name === 'Boom Puff' ? '#fbd9a5' : f.c2)); }).join('');
  if (has('k')) back += P(Array.from({ length: 12 }, (_, i) => `M${l * .3 - i * 4.4} ${h * .6}l-5 10l5-6Z`).join(''), c2);
  /* body: a rounded head, a notch for the mouth, and a taper to the tail */
  const mo = has('J') || has('j') || has('t') || has('W') || has('E'), my = has('W') ? h * .2 : has('J') || has('j') ? h * .22 : 4, md = mo ? Math.max(11, f.L * .2) : 7, nose = blunt ? h * .8 : h * .46;
  const jaw = has('E') ? 4 : has('J') ? -5 : -3;
  body = has('K') ? `M${-l} 0A${l} ${h} 0 1 0 ${l} 0A${l} ${h} 0 1 0 ${-l} 0Z`
    : `M${-l} -4C${-l * .45} ${-h * .62} ${-l * .2} ${-h} ${l * .22} ${-h * .98}C${l * .62} ${-h * .95} ${l} ${-nose} ${l} ${my - 3}Q${l - 1} ${my} ${l - md} ${my + (has('J') ? 3 : 1)}Q${l - md * .4} ${my + (mo ? 6 : 3)} ${l + jaw} ${my + (mo ? 6 : 3)}C${l * .86} ${Math.max(h * .72, my + 9)} ${l * .4} ${h} ${l * .05} ${h * .96}C${-l * .4} ${h * .9} ${-l * .6} ${h * .4} ${-l} 4Z`;
  if (has('D')) body = `M${-l} -5C${-l * .5} -20 -4 -14 ${l * .3} -13L${l * .62} -16L${l} -6L${l} 1L${l - 16} 4L${l - 2} 9L${l * .5} 13C0 16 ${-l * .4} 4 ${-l} 5Z`;
  if (has('Y')) body = `M${l} -2C${l * .7} -17 ${l * .2} -15 0 -9C${-l * .4} -8 ${-l * .7} -4 -${l} 0L${-l * .5} 6Q${-l * .1} 28 ${l * .1} 27Q${l * .7} 18 ${l} -2Z`;
  if (has('Z')) body = `M46 -11L20 -16C-6 -21 -26 -12 -27 5C-28 17 -20 23 -10 21L-9 13C-16 12 -13 -1 2 -2C12 -2 18 -4 24 -7Z`;
  if (has('U') && !has('U1')) back += P(`M${l * .55} -5L${l + 34} 1L${l * .55} 6Z`, c1);
  if (has('U1')) back += P(`M${l * .5} -9L${l + 26} 2L${l * .5} 9Z`, c3) + P(`M${l * .5} 2L${l + 26} 2L${l * .5} 9Z`, c(mix(f.c3, '#ffffff', .2)));
  if (has('P')) back += has('P1') ? P(`M${l * .5} -8L${l + 11} 1Q${l + 13} 5 ${l + 9} 6L${l * .5} 10Z`, c1) : P(`M${l * .5} -8Q${l * .9} -3 ${l + 20} -4Q${l + 25} -5 ${l + 24} 0Q${l + 26} 6 ${l + 20} 5L${l * .5} 11Z`, c(f.name === 'Snoutfish' ? f.c3 : f.c1));
  if (has('N')) back += P(`M${l * .5} 2L${l * .72} 15Q${l * .85} 19 ${l * .93} 12L${l * .95} 0Z`, dark);
  o += back + `<clipPath id="${id}"><path d="${body}"/></clipPath>` + P(body, c1);
  if (!sil) {
    let p = '';
    const pt = k => f.pat.includes(k);
    if (pt('b')) p += P(`M${l + 4} ${h * .3}Q${l * .2} ${h * .75} ${-l} 3V${h + 4}H${l + 4}Z`, c3);
    if (pt('m')) p += C(l * .55, 1, h * .72, c3, .9);
    if (pt('h')) p += P(`M${l * .28} ${-h - 2}Q${l * .02} 0 ${l * .3} ${h + 2}H${l + 6}V${-h - 2}Z`, c3);
    if (pt('H')) p += P(`M${-l * .1} ${-h - 2}Q${l * .15} 0 ${-l * .05} ${h + 2}H${l + 6}V${-h - 2}Z`, c3);
    if (pt('s')) p += [-.62, -.32, -.02, .27].map(k => P(`M${l * k - 2} ${-h - 2}Q${l * k + 11} 0 ${l * k - 3} ${h + 2}H${l * k + 4}Q${l * k + 18} 0 ${l * k + 6} ${-h - 2}Z`, c3, 'opacity=".85"')).join('');
    if (pt('S')) p += [-.62, .2].map(k => P(`M${l * k - 5} ${-h - 2}Q${l * k + 8} 0 ${l * k - 5} ${h + 2}H${l * k + 6}Q${l * k + 20} 0 ${l * k + 6} ${-h - 2}Z`, c3)).join('');
    if (pt('l')) p += [-.5, -.05, .4].map(y => P(`M${l * .4} ${h * y}Q0 ${h * y - 5} ${-l} ${y * 6}Q0 ${h * y + 3} ${l * .4} ${h * y + 4}Z`, c3)).join('');
    if (pt('d')) p += Array.from({ length: 17 }, (_, i) => C(l * .28 - (i * 37 % 100) / 100 * l * 1.15, -h * .75 + (i * 61 % 100) / 100 * h * 1.45, 1.6 + i * 7 % 3 * .9, c3)).join('');
    if (pt('D')) p += [[.05, -.5, .2], [-.22, -.05, .16], [.12, .45, .17], [-.45, -.25, .1], [-.32, .4, .11]].map(([x, y, r]) => C(l * x, h * y, h * r + 1, c3)).join('');
    if (pt('i')) p += [.12, -.1, -.3].map((x, i) => C(l * x, 0, 4 - i, c3)).join('');
    if (pt('z')) p += `<path d="M${l * .3} ${-h}Q${-l * .1} ${-h * .1} ${l * .25} ${h * .5}M${l * .02} ${-h}Q${-l * .5} 0 ${-l * .12} ${h * .7}M${-l * .35} ${-h}Q${-l * .75} 0 ${-l * .45} ${h}" stroke="${c3}" stroke-width="5" fill="none"/>`;
    if (pt('o')) p += C(-2, 0, h * .42, c3) + C(l * .6, -h * .6, h * .3, c3);
    if (pt('c')) p += P(`M${l * .3} ${-h * .1}l5-9l3 5l4-8l4 8l3-5l5 9q-12 6-24 0Z`, c3, 'opacity=".8"');
    if (has('q')) p += P(`M${l * .25} ${-h - 2}L${l * .12} ${-h * .1}L${l * .5} 1L${l + 4} 3V${-h - 2}Z`, c3) + `<path d="M${l * .55} ${-h}L${l * .5} -2M${l * .3} ${-h * .5}L${l} ${-h * .45}" stroke="${dark}" stroke-width="2" fill="none"/>`;
    if (has('V')) p += `<ellipse cx="0" cy="${h * .55}" rx="${l * .5}" ry="${h * .5}" fill="${c(mix(f.c1, '#ffffff', .15))}"/>`;
    if (f.name === 'Elder Cheesefin') p += P(`M${-l * .7} ${h}V${h * .3}q6-7 12 0t12 0t12 0V${h}Z`, '#e9f8c8') + P(`M${-l * .7} ${h}V${h * .55}q6-6 12 0t12 0t12 0V${h}Z`, '#6f9152');
    if (has('G')) p += P(`M${-l * .4} ${-h}L${l * .2} ${-h * .4}L${l * .55} ${-h * .5}L${l * .2} ${-h * 1.1}Z`, c3);
    if (has('R') || D === 'R') p += '';
    p += P(`M${-l} 2Q0 ${h * .75} ${l} ${h * .5}V${h + 5}H${-l}Z`, '#1c1c28', 'opacity=".07"');
    o += `<g clip-path="url(#${id})">${p}</g>`;
    /* side fin */
    if (has('F')) front += [0, 1, 2].map(i => P(`M${l * .1} ${h * .1}Q${-l * .05 - i * 5} ${h * .5} ${-l * .28 - i * 3} ${h * (1.25 - i * .32)}Q${-l * .3 - i * 4} ${h * .5} ${l * .02} ${h * -.05}Z`, i % 2 ? fdark : c2)).join('');
    else if (!has('Y') && !has('Z') && !has('D')) front += P(has('W') ? `M${-l * .05} ${h * .62}Q${-l * .3} ${h * .9} ${-l * .3} ${h * 1.35}Q${-l * .1} ${h * 1.4} ${l * .1} ${h * .72}Z` : `M${l * .16} ${h * .22}Q${-l * .2} ${h * .3} ${-l * .3} ${h * .78}Q${-l * .02} ${h * .95} ${l * .18} ${h * .5}Z`, fdark);
    if (has('Z')) front += [10, 2, -6].map(x => P(`M${x + 3} -3Q${x + 5} 5 ${x - 1} 9Q${x + 1} 3 ${x - 2} -2Z`, c2)).join('');
    if (has('W')) front += P(`M${l - 1} ${my}Q${l - md * .5} ${my + 1} ${l - md} ${my + 1}Q${l - md * .6} ${my + 6} ${l - 2} ${my + 5}Z`, '#fff');
    if (has('E')) front += P(`M${l - md} ${my + 1}Q${l - 4} ${my + 6} ${l + 6} ${my + 2}Q${l + 3} ${my + 14} ${l - md - 2} ${my + 9}Z`, c3);
    if (has('L')) front += P(`M${l - 3} ${my - 4}q9-1 8 4q3 5-6 5q-3-4-2-9Z`, c2);
    if (has('t') || has('j')) front += P(has('j') ? `M${l - 1} ${my - 1}l-3 6l-2-6l-3 6l-2-6l-3 5l-1-4ZM${l - 3} ${my + 8}l-3-5l-2 5l-3-5l-2 5Z` : `M${l - 1} ${my - 1}l-2 5l-2-4l-2 5l-2-5l-2 4l-2-4Z`, '#fff');
    if (has('e')) front += `<path d="M${l - 6} ${my + 5}q2 9-4 15M${l - 11} ${my + 5}q0 9-6 13" stroke="${c2}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (has('S')) front += `<g transform="rotate(8)"><rect x="-13" y="-15" width="19" height="28" rx="2.5" fill="#e42a28"/><rect x="-13" y="-15" width="19" height="4" fill="#cfd5da"/><rect x="-13" y="9" width="19" height="4" fill="#cfd5da"/><path d="M-9 4Q2 3-3-1T2-7" stroke="#fff" stroke-width="3" fill="none"/></g><path d="M-17-10L-22 12M8-12L12 12" stroke="#b9a98a" stroke-width="2"/>`;
    if (has('m')) front += P(`M${l * .05} ${-h * .8}l3-17h26l2 17Z`, '#5b95a0') + P(`M${-l * .1} ${-h * .8}q22 7 45 0q-20-7-45 0Z`, '#4a7f8c');
    if (f.name === 'Koin') front += C(l * .72, -h * .72, 6, '#f3cf52') + C(l * .72, -h * .72, 3.5, '#a88620');
    /* eye */
    const er = +f.eye.replace(/\D/g, '') * .82, ek = f.eye.slice(-1), ex = has('Y') ? l * .5 : has('Z') ? 18 : has('D') ? l * .58 : has('q') ? l * .3 : has('N') ? l * .82 : l * (blunt ? .5 : .56), ey = has('Z') ? -12 : has('Y') ? -11 : has('N') ? 11 : has('D') ? -9 : has('W') ? h * .12 : -h * (blunt ? .16 : .24);
    if (ek === 'm') front += `<ellipse cx="${ex}" cy="${ey}" rx="${er * 1.9}" ry="${er * 1.5}" fill="${dark}"/>`;
    if (ek === 'o') front += C(ex, ey, er * 1.3, lite) + C(ex, ey, er * 1.05, dark);
    if (ek === 'w') front += C(ex, ey, er, '#fff');
    else if (ek === 'r') front += C(ex, ey, er, '#fff') + C(ex, ey, er * .7, '#b4331e') + C(ex, ey, er * .35, INK);
    else if (ek === 'h') front += `<path d="M${ex - 6} ${ey}q6-7 12 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    else if (ek === 'n') front += f.name === 'Shaku' ? P(`M${ex} ${ey}l10 5l-9 1Z`, INK) + C(ex - 1, ey, 4, '#e2555c') : er ? P(`M${ex - 11} ${ey}Q${ex} ${ey - 10} ${ex + 11} ${ey}Q${ex} ${ey + 9} ${ex - 11} ${ey}Z`, c2) + C(ex, ey, er * .8, '#f1ddc4') : '';
    else if (er) {
      if (f.name === 'Geiger') front += C(ex, ey, er * .8, '#7dff1f'); else if (/^Bomb/.test(f.name)) front += C(ex, ey, er * .8, '#ef5aa8');
      else front += C(ex, ey, ek === 'o' ? er * .75 : er, INK);
      const lid = has('q') ? c3 : f.pat.includes('m') || f.pat.includes('h') ? c3 : c1;
      if (ek === 's') front += P(`M${ex - er - 1.5} ${ey - er - 1.5}H${ex + er + 1.5}V${ey - er * .1}H${ex - er - 1.5}Z`, lid);
      if (ek === 'a') front += P(`M${ex - er - 1.5} ${ey - er - 2}H${ex + er + 1.5}V${ey + er * .35}L${ex - er - 1.5} ${ey - er * .7}Z`, lid);
    }
  }
  if (has('u')) front += P(`M${l * .55} ${-h * .5}L${l + 34} ${-h * .55}L${l * .7} ${-h * .22}Z`, c2);
  if (has('c')) front += P(`M${l * .2} ${-h * .75}l-4-17l8 7l5-10l5 10l8-7l-3 17Z`, c2) + C(l * .2 + 9, -h * .75 - 7, 2.5, c('#b5312a'));
  if (has('y')) front += `<path d="M${l * .3} ${-h * .8}C${l * .4} ${-h - 24} ${l * 1.1} ${-h - 20} ${l * 1.15} ${-h * .5}" stroke="${c2}" stroke-width="3" fill="none"/>` + (sil ? '' : C(l * 1.15, -h * .45, 9, '#f4ffe0', .3)) + C(l * 1.15, -h * .45, 4.5, c('#f1fbe8'));
  if (has('D') && !sil) front += P(`M${l * .5} -13Q${l * .2} -30 ${-l * .05} -31Q${l * .2} -20 ${l * .3} -10ZM${l * .62} -15Q${l * .5} -31 ${l * .3} -36Q${l * .5} -22 ${l * .48} -12Z`, c3) + `<path d="M${l * .95} -4Q${l * 1.3} -10 ${l * 1.25} -22M${l * .9} 9Q${l * 1.2} 14 ${l * 1.25} 24" stroke="${c3}" stroke-width="2" fill="none"/>`;
  o += front;
  if (has('g') && !sil) o = `<ellipse rx="${l + 26}" ry="${h + 22}" fill="${lite}" opacity=".14"/><ellipse rx="${l + 13}" ry="${h + 11}" fill="${lite}" opacity=".18"/>` + o;
  return `<g transform="scale(-1 1)translate(6 0)" ${has('x') ? 'opacity=".8"' : ''}>${o}</g>`;
}
const fishSvg = (f, w = 64) => `<svg class="fi" viewBox="-68 -52 136 104" width="${w}" height="${Math.round(w * .765)}" aria-hidden="true">${drawFish(f)}</svg>`;
