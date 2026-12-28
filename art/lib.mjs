// Shared helpers for the drawings.
export const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
export const HELV = "'Helvetica Neue',Helvetica,Arial,'Liberation Sans',sans-serif";
export const n = (v) => v.toLocaleString('en-US');
export const r1 = (v) => { const x = Math.round(v * 10) / 10; return Object.is(x, -0) ? 0 : x; };
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const rel = (...v) => v.map(r1).map((x, i) => (i && x >= 0 ? ' ' : '') + x).join(''); // compact path numbers
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const gauss = (R) => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
export const monthOf = (d) => +d.slice(5, 7) - 1;
export const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
export const longDate = (d) => `${MONTHS[monthOf(d)]} ${+d.slice(8)}, ${d.slice(0, 4)}`;
// Where to print each month's name along the weeks: [[week index, month], ...]. A sliver of a month at the start gets no name.
export function monthMarks(weeks, room) { const out = []; let was = ''; weeks.forEach((w, i) => { const k = w.start.slice(0, 7); if (k !== was) { was = k; out.push([i, monthOf(w.start)]); } }); if (out.length > 1 && out[1][0] < room) out.shift(); return out; }
// The month it took off, if the months before it were quiet. Otherwise null.
export function takeoff(D) { for (let i = 1; i < 12; i++) { const before = sum(D.months.slice(0, i).map((m) => m[1])) / i; if (D.months[i][1] > 300) return D.months[i][1] > before * 8 ? D.months[i][0] : null; } return null; }
// Merged pull requests, when the count includes private repos. Without that it is null and the busiest week or the active days stand in.
export const merged = (D) => (D.mergedPRs === null ? '' : `, ${n(D.mergedPRs)} pull requests merged`);
export const topWeek = (D) => Math.max(...D.weeks.map((w) => w.total));
export const weekday = (d) => new Date(d + 'T12:00:00Z').getUTCDay();
export const P = (d, attrs) => (d ? `<path ${attrs} d="${d}"/>` : '');
export const box = (x, y, w, h) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
export const svg = (W, H, title, body, style = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}">` +
  `<title>${title}</title>${style ? `<style>${style}</style>` : ''}${body}</svg>\n`;
