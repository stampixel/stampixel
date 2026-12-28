// A container ship carrying the last 12 months: one box per 10 contributions, stacked in the week it was shipped.
import { MON, MONTHS, SANS, n, r1, rng, monthMarks, takeoff, P, box, svg } from './lib.mjs';

const LETTERS = {
  S: [4, 'M4 1L3 0H1L0 1V2L1 3H3L4 4V5L3 6H1L0 5'], T: [4, 'M-.55 0H4.55M2 0V6.57'], A: [4, 'M0 6.57V1.4L1.4 0H2.6L4 1.4V6.57M0 3.9H4'],
  M: [5, 'M0 6.57V-.57M5 6.57V-.57M.2-.3L2.5 3.2L4.8-.3'], P: [4, 'M0 6.57V0H3L4 1V2.7L3 3.7H0'], I: [0, 'M0-.57V6.57'],
  X: [4, 'M0-.4L4 6.4M4-.4L0 6.4'], E: [3.6, 'M4.1 0H0V6H4.1M0 3H3.5'], L: [3.4, 'M0-.57V6H3.9'],
  V: [4.2, 'M-.2-.57L2.1 5.5L4.4-.57'], R: [4, 'M0 6.57V0H3L4 1V2.6L3 3.6H0M2 3.6L4.1 6.57'], G: [4, 'M4 1L3 0H1L0 1V5L1 6H3L4 5V3.3H2.1'], N: [4.2, 'M0 6.57V-.57M4.2 6.57V-.57M.1-.2L4.1 6.2'],
  U: [4, 'M0-.57V5L1 6H3L4 5V-.57'], C: [4, 'M4 1L3 0H1L0 1V5L1 6H3L4 5'], K: [3.9, 'M0-.57V6.57M4-.4L.4 3.5M1.5 2.4L4.1 6.4'], ' ': [1.6, ''],
};
// The name follows the work. Today may have only just begun, so it takes three quiet days before it to run aground.
export const shipName = (D) => (D.days.slice(-4).some(([, c]) => c) ? 'EVER GREEN' : 'EVER STUCK');
function lettering(word, x, y, u, color, shadow) {
  let cx = x, out = '';
  for (const c of word) { const [w, d] = LETTERS[c]; if (d) out += `<path transform="translate(${r1(cx)} ${r1(y)}) scale(${u})" d="${d}"/>`; cx += (w + 2.5) * u; }
  const g = (dx, dy, col, op) => `<g transform="translate(${dx} ${dy})" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="1.14" stroke-miterlimit="8">${out}</g>`;
  return { width: cx - x - 2.5 * u, svg: g(0.9, 1.1, shadow, 0.35) + g(0, 0, color, 1) };
}

// Pass `scene` to get the layers for the combined picture instead of a finished SVG.
export default function cargo(D, theme, narrow, scene) {
  const dark = theme === 'dark';
  const T = dark
    ? { hull: ['#3a6cb8', '#274f8d', '#1b3866'], boot: ['#d2513a', '#8f2f20'], steel: '#8fa1b5', steelD: '#5d6f84', house: '#e6ebf1', shade: '#b3bfcc', shade2: '#8b99a9', win: '#ffd27a', glass: '#ffe3a3', name: '#fff', sea: ['#0f2238', '#15304e', '#1d4267', '#27557f'], foam: '#a9cbe6', far: '#1a2532', cloud: '#1b2530', rust: '#e0854f', ink: '#0b1119', gull: '#eef3f7', smoke: '#5b6672',
        box: ['#c94b34', '#e8903f', '#4487ce', '#33a092', '#e6c469', '#8593a3', '#ece9df', '#8a5bb0'] }
    : { hull: ['#22569c', '#173f7a', '#0e2b57'], boot: ['#c1432c', '#7e2417'], steel: '#8496a8', steelD: '#5a6b7d', house: '#fbfcfd', shade: '#d3dbe3', shade2: '#a7b4c1', win: '#33506e', glass: '#4d7394', name: '#fff', sea: ['#d3e7f4', '#b4d5ea', '#8dbfdd', '#6aa8cd'], foam: '#ffffff', far: '#dfe8ef', cloud: '#e9eff4', rust: '#b5643a', ink: '#14202c', gull: '#3a4652', smoke: '#b9c3cc',
        box: ['#b83c27', '#e4802f', '#266cb3', '#218379', '#dfb250', '#6a7a8a', '#e4e0d4', '#6f4597'] };
  const R = rng(20261), W = narrow ? 420 : 846, k = narrow ? 0.72 : 1, bayW = 12, per = narrow ? 2 : 1, boxH = narrow ? 4.8 : 6;
  const weeks = []; D.weeks.forEach((w, i) => { const b = Math.floor(i / per); (weeks[b] ??= { total: 0, start: w.start }).total += w.total; });
  const x0 = narrow ? 64 : 130, sternX = narrow ? 6 : 26, bowX = W - (narrow ? 1 : 10);
  let cum = 0, placed = 0;
  const stacks = weeks.map((w) => { cum += w.total; const upTo = Math.round(cum / 10), c = upTo - placed; placed = upTo; return c; });
  const hullH = narrow ? 70 : 100, deckY = Math.ceil(Math.max(...stacks) * boxH + (narrow ? 26 : 40)), waterY = deckY + hullH, H = waterY + (narrow ? 60 : 78);
  const bw = bayW - 0.9, bh = boxH - 0.6, topOf = (i) => (stacks[i] ? deckY - stacks[i] * boxH : deckY);

  /* ---- boxes ---- */
  const fill = T.box.map(() => ''), tops = T.box.map(() => ''); let ribs = '', hi = '', lo = '', cast = '', logo = '', logo2 = '', doors = '', grille = '', side = '', prev = -1;
  stacks.forEach((c, i) => {
    const x = x0 + i * bayW; let color = 0;
    for (let j = 0; j < c; j++) {
      do { color = Math.floor(Math.pow(R(), 1.15) * T.box.length); } while (color === prev && R() < 0.85); prev = color;
      const y = deckY - (j + 1) * boxH;
      fill[color] += box(x, y, bw, bh);
      hi += `M${x} ${r1(y + 0.3)}h${r1(bw)}`; lo += `M${x} ${r1(y + bh - 0.35)}h${r1(bw)}`;
      cast += `${box(x, y, 0.9, 0.9)}${box(x + bw - 0.9, y, 0.9, 0.9)}${box(x, y + bh - 0.9, 0.9, 0.9)}${box(x + bw - 0.9, y + bh - 0.9, 0.9, 0.9)}`;
      const kind = R();
      if (kind < 0.12) doors += `M${r1(x + 2.4)} ${r1(y + 0.8)}v${r1(bh - 1.6)}M${r1(x + 4.2)} ${r1(y + 0.8)}v${r1(bh - 1.6)}M${r1(x + 6.9)} ${r1(y + 0.8)}v${r1(bh - 1.6)}M${r1(x + 8.7)} ${r1(y + 0.8)}v${r1(bh - 1.6)}M${r1(x + 5.55)} ${r1(y)}v${r1(bh)}`;
      else { for (let q = 1.6; q < bw - 1; q += 1.35) ribs += `M${r1(x + q)} ${r1(y + 0.7)}v${r1(bh - 1.4)}`; }
      if (kind > 0.8 && color !== 6) logo += box(x + 1.8, y + bh * 0.3, 4.6, bh * 0.34);
      else if (kind > 0.68 && color !== 6) logo2 += `M${r1(x + 2)} ${r1(y + bh * 0.36)}h6.4M${r1(x + 2)} ${r1(y + bh * 0.64)}h3.8`;
      else if (kind > 0.6) grille += box(x + 7, y + 1, 2.9, bh - 2);
    }
    if (c) { // lit top face, and a side face wherever the next stack is shorter
      const y = topOf(i), nextTop = i + 1 < stacks.length ? topOf(i + 1) : deckY;
      tops[color] += `M${x} ${r1(y)}l1.7-1.9h${r1(bw)}l-1.7 1.9z`;
      if (nextTop - 1.9 > y) side += `M${r1(x + bw)} ${r1(y)}l1.7-1.9V${r1(nextTop - 1.9)}l-1.7 1.9z`;
    }
  });
  const boxes = tops.map((d, i) => P(d, `fill="${T.box[i]}"`)).join('') + P(tops.join(''), 'fill="#fff" fill-opacity=".38"') + P(side, `fill="${T.ink}" fill-opacity=".72"`) +
    fill.map((d, i) => P(d, `fill="${T.box[i]}"`)).join('') + P(ribs, 'stroke="#000" stroke-opacity=".2" stroke-width=".5"') + P(doors, 'stroke="#fff" stroke-opacity=".55" stroke-width=".45"') +
    P(grille, 'fill="#000" fill-opacity=".34"') + P(logo, 'fill="#fff" fill-opacity=".86"') + P(logo2, 'stroke="#fff" stroke-opacity=".8" stroke-width=".7"') + P(hi, 'stroke="#fff" stroke-opacity=".4" stroke-width=".55"') + P(lo, 'stroke="#000" stroke-opacity=".32" stroke-width=".7"') + P(cast, 'fill="#000" fill-opacity=".3"');

  /* ---- empty racks, visible where nothing was loaded ---- */
  let rack = ''; const rackH = narrow ? 22 : 34;
  for (let i = 0; i <= weeks.length; i += narrow ? 2 : 4) { const x = x0 + i * bayW - 0.9; rack += `M${r1(x)} ${deckY}v-${rackH}M${r1(x - 2)} ${deckY - rackH}h4`; if (i + 1 < weeks.length) { const w = (narrow ? 2 : 4) * bayW; rack += `M${r1(x)} ${deckY - rackH * 0.55}h${w}M${r1(x)} ${deckY}l${w / 2}-${r1(rackH * 0.55)}l${w / 2} ${r1(rackH * 0.55)}`; } }

  /* ---- hull ---- */
  const s = sternX, b = bowX, foc = narrow ? 11 : 16;
  const hull = `M${s} ${deckY - 6}L${s + 18} ${deckY}H${b - 74 * k}L${b - 62 * k} ${deckY - foc}L${b} ${deckY - foc - 5}C${b - 12 * k} ${deckY + 24} ${b - 34 * k} ${waterY - 18} ${b - 46 * k} ${waterY + 14}H${s + 26}C${s + 14} ${waterY + 4} ${s + 3} ${waterY - 20} ${s} ${deckY - 6}Z`;
  let seams = '', rust = '', scup = '', tick = '';
  for (let q = 1; q < 6; q++) seams += `M0 ${r1(deckY + (hullH * q) / 6)}H${W}`;
  for (let q = 0; q < 6; q++) for (let x = s + 14 + (q % 2) * 21; x < b; x += 42) seams += `M${x} ${r1(deckY + (hullH * q) / 6)}v${r1(hullH / 6)}`;
  for (let x = x0 + 18; x < b - 80; x += narrow ? 47 : 53) { const y = deckY + (narrow ? 18 : 24), len = 9 + R() * (narrow ? 14 : 26); scup += box(x, y, 3.4, 1.5); rust += `M${r1(x + 0.4)} ${y + 1.5}h2.6l-.8 ${r1(len)}h-.7z`; }
  let drafts = ''; [0, 1, 2, 3].forEach((q) => { const y = waterY - 9 - q * (narrow ? 6 : 8); drafts += `<text class="d" x="${r1(b - (narrow ? 41 : 56) + q * (narrow ? 1.6 : 2.4))}" y="${y}">${9 + q}</text><text class="d" x="${s + (narrow ? 16 : 22) - q}" y="${y}">${9 + q}</text>`; });
  const plim = [x0 + (weeks.length * bayW) * 0.94, waterY - (narrow ? 15 : 21)];
  const hx0 = b - (narrow ? 20 : 44), hy0 = deckY + (narrow ? 1 : 6); // anchor pocket
  const anchor = `<g transform="translate(${r1(hx0)} ${r1(hy0)}) scale(${k})"><ellipse rx="5" ry="3.6" fill="${T.ink}" fill-opacity=".55"/><path d="M0 0V13M-6.5 8.5Q-5 15 0 15.5Q5 15 6.5 8.5M-8 11l1.5-3 2.2 2.4M8 11l-1.5-3-2.2 2.4M-3 4.5H3" fill="none" stroke="${T.house}" stroke-width="1.8" stroke-linecap="round"/></g>`;
  rust += `M${r1(hx0 - 3 * k)} ${r1(hy0 + 15 * k)}h${r1(6 * k)}l${r1(-2 * k)} ${r1(26 * k)}h${r1(-2 * k)}z`;
  let ports = ''; for (let q = 0; q < (narrow ? 3 : 5); q++) ports += `<circle cx="${s + 20 * k + 8 + q * 11 * k}" cy="${deckY + (narrow ? 27 : 38)}" r="${r1(2.5 * k)}"/>`;
  let labels = '';
  monthMarks(weeks, narrow ? 2 : 3).forEach(([at0, m]) => { if (!narrow || at0 < weeks.length - 1) { const x = x0 + (at0 === 1 ? 0 : at0) * bayW; tick += `M${x + 0.3} ${deckY + 3}v${narrow ? 3 : 4}`; labels += `<text x="${x}" y="${deckY + (narrow ? 15 : 18)}">${MON[m]}</text>`; } });
  const u = narrow ? 4.1 : 6, painted = scene ? 'STAMPIXEL' : shipName(D), nameW = lettering(painted, 0, 0, u, '', '').width;
  const name = lettering(painted, x0 + (weeks.length * bayW - nameW) / 2 - 10, waterY - 6.6 * u - (narrow ? 10 : 15), u, T.name, T.ink).svg;

  /* ---- railings ---- */
  const rail = (xa, xb, y, h = 7, st = 6) => { let d = `M${r1(xa)} ${r1(y - h)}H${r1(xb)}M${r1(xa)} ${r1(y - h * 0.5)}H${r1(xb)}`; for (let x = xa; x <= xb + 0.1; x += st) d += `M${r1(x)} ${r1(y)}v${r1(-h)}`; return d; };

  /* ---- accommodation block, drawn full size and scaled down on phones ---- */
  const hw = 46, hh = 158, lv = 18; let sl = '', wn = '', dr = '', hr = '', st = '', sh = '';
  for (let q = 0; q < 6; q++) {
    const y = -q * lv; sl += box(-5, y - 1.8, hw + 10, 1.8); hr += rail(-5, 0, y - 1.8, 6, 2.5) + rail(hw, hw + 5, y - 1.8, 6, 2.5);
    for (let c = 0; c < 5; c++) if (!(c === 4 && q % 2 === 0)) wn += box(5 + c * 7.4, y - 12.6, 4.2, 5.2); else dr += box(5 + c * 7.4, y - 13.4, 4.4, 11.4);
    sh += box(0, y - lv, hw, 2.4); st += q % 2 ? `M-5 ${y - 1.8}L-14 ${y - lv - 1.8}` : `M-14 ${y - 1.8}L-5 ${y - lv - 1.8}`; st += `M-15 ${y - lv - 1.8}h11`;
  }
  const by = -6 * lv; // bridge deck
  let mull = ''; for (let c = 0; c <= 9; c++) mull += `M${r1(-12 + c * 7.8)} ${by - 15}l${r1((c - 4.5) * -0.15)} 9`;
  const house =
    `<g transform="translate(${s + (narrow ? 21 : 36)} ${deckY}) scale(${narrow ? 0.66 : 1})">` +
    // funnel and exhaust
    `<path fill="${T.shade2}" d="M-27 ${by + 6}h2.6v-12h2.6v12h3.4v-17h2.8v17z"/>` +
    `<path fill="${T.boot[0]}" d="M-30 0V${by + 34}L-28 ${by + 6}H-14L-12 ${by + 34}V0z"/><path fill="${T.house}" d="M-29.4 ${by + 24}L-28.6 ${by + 14}H-13.4L-12.6 ${by + 24}z"/><path fill="#000" fill-opacity=".18" d="M-17 0V${by + 6}h3L-12 ${by + 34}V0z"/>` +
    `<path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".7" d="M-30 ${by + 44}h18M-30 ${by + 62}h18M-30 ${by + 80}h18M-30 ${by + 98}h18M-22 ${by + 34}V0"/>` +
    // tower
    `<path fill="${T.house}" d="M0 0V${by}H${hw}V0z"/><path fill="${T.shade}" d="M${hw - 8} 0V${by}h8V0z"/>${P(sh, `fill="${T.shade2}" fill-opacity=".45"`)}${P(sl, `fill="${T.shade}"`)}${P(wn, `fill="${T.win}"`)}${P(dr, `fill="${T.shade2}"`)}` +
    P(st, `fill="none" stroke="${T.steelD}" stroke-width="1"`) + P(hr, `fill="none" stroke="${T.steel}" stroke-width=".5"`) +
    // bridge with wings
    `<path fill="${T.shade2}" d="M-10 ${by - 2}L0 ${by + 14}V${by - 2}zM${hw + 10} ${by - 2}L${hw} ${by + 14}V${by - 2}z"/><path fill="${T.house}" d="M-16 ${by - 2}H${hw + 16}V${by - 5}H${hw + 11}L${hw + 14} ${by - 18}H-14L-11 ${by - 5}H-16z"/>` +
    `<path fill="${T.glass}" d="M-12.6 ${by - 16}H${hw + 12.6}L${hw + 10.6} ${by - 6.5}H-10.6z"/>` + P(mull, `stroke="${T.house}" stroke-width="1.1"`) +
    `<path fill="${T.shade}" d="M-17 ${by - 21}H${hw + 17}v3H-17z"/>` + P(rail(-14, hw + 14, by - 21, 6, 4), `fill="none" stroke="${T.steel}" stroke-width=".55"`) +
    // roof gear
    `<circle cx="4" cy="${by - 27}" r="5" fill="${T.house}"/><path fill="${T.shade}" d="M4 ${by - 32}a5 5 0 010 10z"/><circle cx="${hw - 4}" cy="${by - 25}" r="3.4" fill="${T.house}"/>` +
    `<path fill="none" stroke="${T.steelD}" stroke-width="1.6" d="M20 ${by - 21}V${by - 58}"/><path fill="none" stroke="${T.steelD}" stroke-width=".8" d="M10 ${by - 44}H30M13 ${by - 51}H27M20 ${by - 34}L30 ${by - 44}M20 ${by - 34}L10 ${by - 44}M34 ${by - 21}V${by - 48}M-6 ${by - 21}V${by - 42}"/>` +
    `<g class="radar" style="transform-origin:20px ${by - 38}px"><path fill="${T.house}" d="M8 ${by - 40}h24v3.6H8z"/></g><circle class="blink" cx="20" cy="${by - 60}" r="1.9" fill="#ff4d3d"/>` +
    `</g>`;
  const fx = s + (narrow ? 4 : 5), fy = deckY - 5; // it streams aft, the ship is under way
  const flag = `<g transform="translate(${fx} ${fy}) scale(${narrow ? -0.45 : -0.95} ${narrow ? 0.6 : 0.95})"><path stroke="${T.steelD}" stroke-width="1.2" d="M0 0L-3-34"/><g class="flag" style="transform-origin:-3px -28px"><path fill="#d8322b" d="M-3-34q6-2.5 12 0t12 0v13q-6 2.5-12 0t-12 0z"/><path fill="#fff" d="M3.5-35q3-.5 5.5 1t5.5.6v13q-3 .3-5.5-.7t-5.5-.9z"/><path fill="#d8322b" d="M9-31l1.3 2 1.8-.4-.5 2.2 1.3 1-2.2.7-.3 1.5-1.4-.6-1.4.6-.3-1.5-2.2-.7 1.3-1-.5-2.2 1.8.4z"/></g></g>`;
  const raft = `<g transform="translate(${s + (narrow ? 58 : 91)} ${deckY - (narrow ? 26 : 40)}) scale(${narrow ? 0.62 : 0.95})"><path fill="none" stroke="${T.steelD}" stroke-width="1.3" d="M-10-4v-9q0-4 4-4M7-4v-9q0-4 4-4"/><path fill="#ee7d1f" d="M-9-3.5q0-3 4-3h9q5 0 6 5.5 0 2.5-3 2.5H-6q-3 0-3-5z"/><path fill="#000" fill-opacity=".35" d="M-4-4.5h2.5v2H-4zM0-4.5h2.5v2H0z"/></g>`;

  /* ---- bow gear ---- */
  const fy2 = deckY - foc - 1;
  const bowGear = `<g transform="translate(${r1(b - 40 * k)} ${r1(fy2 - 1)}) scale(${k})"><path fill="${T.steelD}" d="M-14 0v-4h4v-3h7v3h4v4z"/><circle cx="-6.5" cy="-5" r="3" fill="${T.steel}"/><path stroke="${T.steelD}" stroke-width="1.5" d="M8-1V-34"/><path stroke="${T.steelD}" stroke-width=".7" d="M8-32L27-3M8-32L-12-2M3-24h10"/><circle class="blink" cx="8" cy="-36" r="1.7" fill="${dark ? '#fff3c4' : '#f2b632'}"/></g>`;
  const rails = P(rail(x0 - 2, b - 76 * k, deckY, narrow ? 4.5 : 6, narrow ? 5 : 6) + rail(b - 60 * k, b - 6 * k, fy2, 6 * k, 5 * k), `fill="none" stroke="${dark ? '#cfd9e4' : '#fff'}" stroke-opacity="${dark ? 0.35 : 0.5}" stroke-width=".5"`);

  /* ---- crew: idle where nothing was loaded, otherwise up on the lowest stacks near the stern ---- */
  const near = narrow ? 8 : 16, empty = stacks.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0 && i < near);
  const free = empty.length > 5 ? empty : stacks.slice(0, near).map((c, i) => [c, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map((q) => q[1]).sort((a, b) => a - b), foot = (i) => (stacks[i] ? topOf(i) - 1 : deckY);
  const lone = stacks.findIndex((c, i) => c > 0 && !free.includes(i)), at = (i) => x0 + i * bayW + 5.5, skin = '#e8b48c';
  const man = (x, y, vest, legs, extra = '') => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${narrow ? 0.95 : 1.15})">${legs}<path fill="${vest}" d="M-2.2-10.5h4.4v5.5h-4.4z"/><path fill="#fff" fill-opacity=".7" d="M-2.2-8.2h4.4v.9h-4.4z"/><circle cy="-12.3" r="1.7" fill="${skin}"/><path fill="#ffd23f" d="M-2.4-12.5q0-2.3 2.4-2.3t2.4 2.3z"/>${extra}</g>`;
  const stand = `<path stroke="#26415e" stroke-width="1.7" d="M-1.1-5V0M1.1-5V0"/>`, sit = `<path fill="none" stroke="#26415e" stroke-width="1.7" d="M-.5-5.5h4V0"/>`;
  const cast0 = at(free[0]), rodLen = narrow ? 13 : 20;
  const hook = [cast0 + rodLen + 6, waterY + (scene ? scene.hook : narrow ? 24 : 32)];
  const rod = foot(free[0]); let crew = man(cast0, rod, '#ee7d1f', stand, `<path fill="none" stroke="${skin}" stroke-width="1.2" d="M1.5-9.5L5-9"/>`) +
    `<path fill="none" stroke="${T.steelD}" stroke-width=".9" d="M${r1(cast0 + 4)} ${r1(rod - 9)}L${r1(cast0 + rodLen + 6)} ${r1(rod - 24 * k - 4)}"/>`;
  if (free[2] !== undefined) crew += man(at(free[2]), foot(free[2]), '#33a092', stand, `<path stroke="${T.steelD}" stroke-width=".8" d="M4.5-11L6.5 0"/><path fill="#caa15a" d="M4.8-1.5h4L9.5.5h-5.2z"/><path stroke="${skin}" stroke-width="1.2" d="M1.5-9.5L4.8-8"/>`);
  crew += man(at(lone) - 1, topOf(lone) + 5.5, '#ee7d1f', sit, '');
  if (free.length > 5) { const i = free[Math.min(free.length - 1, narrow ? 5 : 8)]; crew += `<g transform="translate(${r1(at(i))} ${r1(foot(i))}) scale(${narrow ? 0.95 : 1.15})"><path fill="none" stroke="${T.steelD}" stroke-width=".9" d="M-6-7L-1-2.5H6M-3 0L0-3M4 0L2-3"/><path stroke="#33a092" stroke-width="2.6" stroke-linecap="round" d="M-4-6.5L0-3.5"/><path stroke="#26415e" stroke-width="1.7" stroke-linecap="round" d="M0-3.5H6"/><circle cx="-5.6" cy="-8.3" r="1.7" fill="${skin}"/><path fill="#d8322b" d="M3-15q5-5 10 0z"/><path stroke="${T.steelD}" stroke-width=".6" d="M8-15V0"/></g>`; }
  crew += man(b - 14 * k, fy2, '#ee7d1f', stand, scene ? `<path stroke="${skin}" stroke-width="1.3" d="M-1.6-10L-3-16M1.6-10L-1.6-15"/>` : `<path stroke="${skin}" stroke-width="1.2" d="M1-10L3.2-12"/><path fill="${T.ink}" d="M1.8-13h3.4v1.6h-3.4z"/>`);

  const gull = (x, y, z, flip) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${flip ? -z : z} ${z})"><path fill="${T.gull}" d="M-9-3Q-4-7 0-1Q5-8 11-4Q5-4.5 2 1Q0 2.5-3 1.5Q-1 0-2-1Q-5-4-9-3z"/></g>`;
  const gulls = narrow ? gull(92, deckY - 62, 0.7) + gull(112, deckY - 84, 0.5, 1) + gull(78, deckY - 104, 0.45) : gull(196, deckY - 92, 0.85) + gull(228, deckY - 120, 0.6, 1) + gull(168, deckY - 134, 0.5) + gull(262, deckY - 78, 0.55) + gull(804, deckY - 74, 0.6, 1);

  /* ---- distance: the port it left ---- */
  const crane = (x, z) => `<g transform="translate(${x} ${waterY}) scale(${z})"><path fill="none" stroke="${T.far}" stroke-width="2.4" d="M0 0V-118M34 0V-118M0-40H34M0-80H34M0-80L34-40M34-80L0-40M0-118L34-80M-84-118H72M-84-113H72M8-118L18-158L72-118M18-158L-46-118M18-158L-84-118M-84-118l6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5M-58-113v44M-50-113v44M-62-69h16v7h-16z"/><path fill="${T.far}" d="M8-134h20v14H8z"/></g>`;
  const cloud = (x, y, z) => `<path transform="translate(${x} ${y}) scale(${z})" fill="${T.cloud}" d="M0 0q2-11 14-10q5-13 20-9q8-12 23-5q13-4 16 8q14 0 13 9q10 1 9 7z"/>`;
  const back = narrow ? cloud(20, 60, 0.7) + cloud(330, 40, 0.55) + crane(88, 0.75) + crane(140, 0.6) : cloud(96, 42, 0.95) + cloud(210, 78, 0.6) + cloud(24, 100, 0.6) + crane(206, 1.05) + crane(296, 0.82) + crane(150, 0.6);

  /* ---- sea ---- */
  const wave = (y, a, L, color, cls) => { let d = `M${-L} ${y}`; for (let x = -L; x < W + L; x += L) d += `q${L / 4} ${-a} ${L / 2} 0t${L / 2} 0`; return `<path class="${cls}" fill="${color}" d="${d}V${H + 6}H${-L}z"/>`; };
  let foam = '', glint = '';
  for (let q = 0; q < (narrow ? 34 : 74); q++) { const x = R() * W, y = waterY + 9 + Math.pow(R(), 0.8) * (H - waterY - 18), w = 5 + R() * 18; foam += `M${r1(x)} ${r1(y)}q${r1(w / 4)}-2 ${r1(w / 2)} 0t${r1(w / 2)} 0`; }
  for (let q = 0; q < (narrow ? 26 : 60); q++) { const y = waterY + 12 + R() * (narrow ? 26 : 36), x = s + 30 + R() * (b - s - 90), w = 10 + R() * 30; glint += `M${r1(x)} ${r1(y)}h${r1(w)}`; }
  const bx = b - 44 * k;
  const spray = `<path fill="${T.foam}" fill-opacity="${dark ? 0.75 : 1}" d="M${r1(bx - 20 * k)} ${waterY + 9}q${10 * k}-6 ${18 * k}-13q-1 5-3 8q8-4 14-11q-1 8-6 12q8-1 15-6q-3 8-12 12z"/>`;
  const wakeW = `<path fill="none" stroke="${T.foam}" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round" d="M${s + 22} ${waterY + 6}q-10-3-18 1M${s + 26} ${waterY + 12}q-14-3-26 2M${s + 32} ${waterY + 18}q-16-1-28 3"/>`;
  const fish = (x, y, z, c) => `<path transform="translate(${r1(x)} ${r1(y)}) scale(${z} ${Math.abs(z)})" fill="${c}" d="M-7 0Q-2-5 5-1L9-4V4L5 1Q-2 5-7 0z"/>`;
  const line = `<path fill="none" stroke="${dark ? '#dfe7ee' : scene ? '#93a5b6' : '#5a6b7d'}" stroke-width="${scene ? (narrow ? 0.8 : 1) : '.55'}" d="M${r1(hook[0])} ${r1(rod - 24 * k - 4)}V${hook[1] - 3}q0 4-2.5 2.5"/>`;
  const under = line + fish(hook[0] + 14, hook[1] + 3, 0.9, dark ? '#e8903f' : '#d9722b') + fish(hook[0] - 17, hook[1] + 9, -0.7, dark ? '#4487ce' : '#2c6ea6') + fish(hook[0] + 30, hook[1] + 13, 0.6, dark ? '#4487ce' : '#2c6ea6');

  let smoke = ''; for (let q = 0; q < 4; q++) smoke += `<circle class="puff" style="animation-delay:${-q * 1.6}s" cx="${s + (narrow ? 6 : 15)}" cy="${deckY - (narrow ? 82 : 122)}" r="${narrow ? 4 : 6}" fill="${T.smoke}"/>`;
  const style = `text{font:700 ${narrow ? 10 : 11.5}px ${SANS};fill:#fff;fill-opacity:.9}.d{font-size:${narrow ? 4.6 : 6.4}px;font-weight:700;fill-opacity:.85}` +
    `.ship{animation:bob 7s ease-in-out infinite alternate;transform-origin:${scene ? `${W / 2}px ${r1(H * 0.9)}px` : '50% 90%'}}.w1{animation:dr 9s linear infinite}.w2{animation:dr 13s linear infinite reverse}.w3{animation:dr 7s linear infinite}` +
    `.radar{animation:ra 3s linear infinite}.blink{animation:bl 1.8s steps(2,start) infinite}.puff{opacity:0;animation:pf 6.4s linear infinite}.flag{animation:fl 1.6s ease-in-out infinite alternate}` +
    `@keyframes bob{from{transform:translateY(-1px) rotate(-.2deg)}to{transform:translateY(1.4px) rotate(.2deg)}}@keyframes dr{to{transform:translateX(-60px)}}@keyframes ra{50%{transform:scaleX(.15)}}@keyframes bl{50%{opacity:.15}}` +
    `@keyframes pf{0%{opacity:0;transform:translate(0,0)}15%{opacity:.5}to{opacity:0;transform:translate(-${narrow ? 14 : 34}px,-${narrow ? 40 : 58}px)}}@keyframes fl{from{transform:skewY(-3deg)}to{transform:skewY(4deg) scaleX(.94)}}` +
    `@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
  const grad = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((q, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${q}"/>`).join('')}</linearGradient>`;
  const body = `<defs>${grad('hg', T.hull)}${grad('bt', T.boot)}<linearGradient id="fl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient><clipPath id="h"><path d="${hull}"/></clipPath>` +
    `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".66" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="${waterY - 14}" width="${W}" height="${H - waterY + 14}"><rect y="${waterY - 14}" width="${W}" height="${H - waterY + 14}" fill="url(#f)"/></mask></defs>` +
    `${back}${gulls}<g mask="url(#m)">${wave(waterY - 3, 4.5, 60, T.sea[1], 'w2')}</g>` +
    `<g class="ship">${smoke}${flag}${P(rack, `fill="none" stroke="${T.steel}" stroke-width="${narrow ? 0.8 : 1.1}"`)}${house}${raft}${boxes}${crew}${rails}` +
    `<path fill="url(#hg)" d="${hull}"/><g clip-path="url(#h)"><rect y="${waterY - (narrow ? 7 : 10)}" width="${W}" height="40" fill="url(#bt)"/><rect y="${waterY - (narrow ? 8.4 : 11.6)}" width="${W}" height="1.4" fill="#fff" fill-opacity=".8"/>` +
    `<rect y="${deckY - foc - 8}" width="${W}" height="${foc + 11}" fill="#fff" fill-opacity=".1"/>${P(seams, 'stroke="#000" stroke-opacity=".17" stroke-width=".7" fill="none"')}${P(rust, `fill="${T.rust}" fill-opacity=".38"`)}${P(scup, `fill="${T.ink}" fill-opacity=".7"`)}<rect width="${W}" height="${H}" fill="url(#fl)"/></g>` +
    `<path fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" d="M${s + 1} ${deckY - 5}L${s + 18} ${deckY + 0.6}H${b - 74 * k}L${b - 62 * k} ${deckY - foc + 0.6}L${b - 1} ${deckY - foc - 4}"/>` +
    `<g fill="${T.glass}" stroke="${T.house}" stroke-width=".8">${ports}</g>${P(tick, 'stroke="#fff" stroke-opacity=".6" stroke-width="1"')}${anchor}${labels}${drafts}` +
    `<g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1"><circle cx="${r1(plim[0])}" cy="${plim[1]}" r="${narrow ? 3 : 4.4}"/><path d="M${r1(plim[0] - (narrow ? 5 : 7.5))} ${plim[1]}h${narrow ? 10 : 15}"/></g>${name}</g>` +
    `<g mask="url(#m)">${wave(waterY + 5, 3.8, 60, T.sea[2], 'w1')}${P(glint, `stroke="${T.hull[1]}" stroke-opacity="${dark ? 0.5 : 0.22}" stroke-width="1.6" stroke-linecap="round"`)}${under}<g fill-opacity=".55">${wave(waterY + (narrow ? 26 : 32), 4.4, 60, T.sea[3], 'w3')}</g>${P(foam, `fill="none" stroke="${T.foam}" stroke-opacity="${dark ? 0.4 : 0.75}" stroke-width="1" stroke-linecap="round"`)}${spray}${wakeW}</g>`;
  if (scene) { // cutaway: the hull carries on below the waterline
    const kd = narrow ? 32 : 46, q = (v) => r1(v * k), wy = waterY;
    const keel = `M${s + 24} ${wy - 2}L${r1(s + 34)} ${wy + 9}L${r1(s + 74 * k)} ${wy + 15}C${r1(s + 84 * k)} ${r1(wy + kd * 0.5)} ${r1(s + 84 * k)} ${wy + kd} ${r1(s + 112 * k)} ${wy + kd}H${r1(b - 96 * k)}C${r1(b - 58 * k)} ${wy + kd} ${r1(b - 22 * k)} ${wy + kd + 2} ${r1(b - 15 * k)} ${r1(wy + kd * 0.66)}C${r1(b - 11 * k)} ${r1(wy + kd * 0.36)} ${r1(b - 34 * k)} ${r1(wy + kd * 0.28)} ${r1(b - 46 * k)} ${wy + 8}V${wy - 2}z`;
    let plates = '', barn = '', anode = '';
    for (let j = 1; j < 3; j++) plates += `M0 ${r1(wy + 6 + (kd * j) / 3)}H${W}`;
    for (let j = 0; j < 3; j++) for (let x = s + 60 + (j % 2) * 24; x < b; x += 48) plates += `M${x} ${r1(wy + 6 + (kd * (j - 0.4)) / 3)}v${r1(kd / 3)}`;
    for (let j = 0; j < (narrow ? 60 : 150); j++) { const x = s + 80 * k + R() * (b - s - 130 * k), y = wy + kd - Math.pow(R(), 2.2) * kd * 0.7 - 1.5, z = 0.6 + R() * 1.3; barn += `M${r1(x - z)} ${r1(y)}a${r1(z)} ${r1(z)} 0 1 0 ${r1(2 * z)} 0a${r1(z)} ${r1(z)} 0 1 0 ${r1(-2 * z)} 0`; }
    for (let x = s + 130 * k; x < b - 120 * k; x += 74 * k) anode += box(x, wy + kd * 0.62, 13 * k, 3 * k);
    const px = s + 60 * k, py = wy + kd * 0.62;
    const below = `<path fill="${T.boot[1]}" d="M${r1(px - 24 * k)} ${wy + 9}h${q(13)}l${q(-2)} ${r1(kd * 0.86 - 9)}h${q(-13)}z"/><path stroke="${T.brass ?? '#d0a04a'}" stroke-width="${q(3.4)}" d="M${r1(px - 2)} ${r1(py)}H${r1(px + 26 * k)}"/><g transform="translate(${r1(px)} ${r1(py)}) scale(${k})" fill="#d9a94c" stroke="#7d5b1e" stroke-width=".7"><path d="M-1.5-2Q-7-9-3-16Q3-14 1.5-2zM-1.5 2Q-7 9-3 16Q3 14 1.5 2zM-1-1.5Q4-5 6-11Q1-12-2-3zM-1 1.5Q4 5 6 11Q1 12-2 3z"/><circle r="3.2"/></g>` +
      `<path fill="url(#ku)" d="${keel}"/><g clip-path="url(#kc)">${P(plates, 'fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7"')}${P(barn, `fill="${T.shade}" fill-opacity=".42"`)}${P(anode, `fill="${T.shade}" fill-opacity=".75"`)}</g>`;
    const defs = body.slice(body.indexOf('<defs>') + 6, body.indexOf('</defs>')).replace(/<linearGradient id="f".*$/, '') +
      `<linearGradient id="ku" gradientUnits="userSpaceOnUse" x1="0" y1="${wy + 6}" x2="0" y2="${wy + kd}"><stop offset="0" stop-color="${T.boot[0]}"/><stop offset="1" stop-color="${T.boot[1]}"/></linearGradient><clipPath id="kc"><path d="${keel}"/></clipPath>` +
      `<linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="${wy}" x2="0" y2="${wy + kd * 1.7}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="${wy - 14}" width="${W}" height="${kd * 2}"><rect y="${wy - 14}" width="${W}" height="${kd * 2}" fill="url(#f)"/></mask>`;
    const ship = body.slice(body.indexOf('<g class="ship">'), body.indexOf('<g mask="url(#m)">', body.indexOf('<g class="ship">'))).replace('<g class="ship">', '<g class="ship">' + below).replace('fill="url(#bt)"', `fill="${T.boot[0]}"`);
    const front = `${line}<g mask="url(#m)"><g fill-opacity=".42">${wave(wy + 5, 3.8, 60, T.sea[2], 'w1')}</g>${P(foam, `fill="none" stroke="${T.foam}" stroke-opacity="${dark ? 0.35 : 0.6}" stroke-width="1" stroke-linecap="round"`)}</g>`;
    return { W, H, deckY, waterY, keel: kd, k, hook, hand: [b - 14 * k - (narrow ? 2 : 3), fy2 - (narrow ? 15 : 18)], style, defs, back: back + gulls, wave: wave(wy - 3, 4.5, 60, T.sea[1], 'w2'), ship, front, sea: T.sea, fish };
  }
  return svg(W, H, `A container ship named ${shipName(D).toLowerCase()}, loaded with ${n(D.total)} contributions, one box for every ten, stacked by the week they were shipped over the last 12 months.${takeoff(D) === null ? '' : ` The crew has nothing to do until ${MONTHS[takeoff(D)]}.`}`, body, style);
}
