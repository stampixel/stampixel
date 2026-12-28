// Pulls your last 12 months from GitHub, then redraws.
//   node refresh.mjs --live    the profile README, with its drawings in drawings/
//   node refresh.mjs           every version in build.mjs, in their own folders
// Needs the gh command, signed in.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ship, write } from './ship.mjs';

const sum = (a) => a.reduce((x, y) => x + y, 0);
const shift = (d, by) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + by); return t.toISOString().slice(0, 10); };

// `all` is every day since the account started, oldest first: [[date, count], ...]
export function summarise(all, { mergedPRs, privatePct }) {
  const days = all.slice(-365), asOf = days.at(-1)[0], from = days[0][0], before = all.slice(0, -365);
  const weeks = []; days.forEach(([d, c]) => { if (!weeks.length || new Date(d + 'T12:00:00Z').getUTCDay() === 0) weeks.push({ start: d, total: 0, days: [] }); const w = weeks.at(-1); w.total += c; w.days.push(c); });
  // twelve months ending with the current one; 365 days hold every day of the year once, so no month is counted twice
  const now = +asOf.slice(5, 7) - 1, months = Array.from({ length: 12 }, (_, i) => { const m = (now + 1 + i) % 12; return [m, sum(days.filter(([d]) => +d.slice(5, 7) - 1 === m).map(([, c]) => c))]; });
  // everything before the window, by year; "early" marks a year whose later days are already inside the window
  const layers = [...new Set(before.map(([d]) => d.slice(0, 4)))].map((y) => { const cut = days.some(([d, c]) => c && d.startsWith(y)); return { name: cut ? `early ${y}` : y, total: sum(before.filter(([d]) => d.startsWith(y)).map(([, c]) => c)) }; }).filter((l) => l.total);
  let run = 0, longest = 0, longEnd = ''; days.forEach(([d, c]) => { run = c ? run + 1 : 0; if (run > longest) { longest = run; longEnd = d; } });
  return { asOf, from, total: sum(days.map(([, c]) => c)), mergedPRs, privatePct, prior: sum(layers.map((l) => l.total)), layers, months, active: days.filter(([, c]) => c).length, longest, longEnd, best: days.reduce((a, b) => (b[1] > a[1] ? b : a)), weeks, days };
}

function pull() {
  const login = 'stampixel', gql = (q) => JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${q}`], { encoding: 'utf8', maxBuffer: 1 << 26 })).data;
  const today = new Date().toISOString().slice(0, 10), born = +gql(`{ user(login: "${login}") { createdAt } }`).user.createdAt.slice(0, 4), years = []; for (let y = born; y <= +today.slice(0, 4); y++) years.push(y);
  const cal = 'contributionCalendar { weeks { contributionDays { date contributionCount } } }';
  const u = gql(`{ user(login: "${login}") { ${years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { ${cal} }`).join(' ')} } }`).user;
  const all = years.flatMap((y) => u['y' + y].contributionCalendar.weeks.flatMap((w) => w.contributionDays)).map((d) => [d.date, d.contributionCount]).filter(([d]) => d <= today);
  const from = shift(today, -364), w = gql(`{ user(login: "${login}") { c: contributionsCollection(from: "${from}T00:00:00Z", to: "${today}T23:59:59Z") { restrictedContributionsCount contributionCalendar { totalContributions } } } s: search(type: ISSUE, query: "author:${login} is:pr is:merged merged:${from}..${today}") { issueCount } p: search(type: ISSUE, query: "author:${login} is:pr is:merged is:private merged:${from}..${today}") { issueCount } }`);
  // The robot on GitHub can't see private repos, so its pull request count would be far too low. Better to leave it out.
  const partial = w.user.c.restrictedContributionsCount > 0 && w.p.issueCount === 0;
  const D = summarise(all, { mergedPRs: partial ? null : w.s.issueCount, privatePct: Math.round((w.user.c.restrictedContributionsCount / w.user.c.contributionCalendar.totalContributions) * 100) });
  if (!D.total) throw new Error('GitHub returned an empty year.');
  if (D.total !== w.user.c.contributionCalendar.totalContributions) throw new Error(`Day by day adds up to ${D.total}, GitHub says ${w.user.c.contributionCalendar.totalContributions}. Try again.`);
  return D;
}

// A contribution landing halfway through makes the numbers disagree, and GitHub has bad moments, so try a few times.
async function steady(tries = 4) {
  for (let i = 1; ; i++) try { return pull(); } catch (e) { if (i === tries) throw e; console.log(`try ${i}: ${String(e.message).split('\n')[0]}`); await new Promise((ok) => setTimeout(ok, i * 10000)); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = path.dirname(fileURLToPath(import.meta.url));
  const D = await steady();
  console.log(`${D.total} contributions from ${D.from} to ${D.asOf}, ${D.privatePct}% private`);
  if (process.argv.includes('--live')) write(D, ship, path.join(root, 'README.md'), path.join(root, 'drawings'));
  else { fs.writeFileSync(path.join(root, 'data.json'), JSON.stringify(D)); (await import('./build.mjs')).writeAll(D); }
}
