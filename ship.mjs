// The profile README: a cargo ship, and what goes under it. refresh.mjs draws it, .github/workflows/redraw.yml runs that every hour.
import fs from 'node:fs';
import path from 'node:path';
import cargo from './art/cargo.mjs';

// The drawings live on their own branch, see .github/save.sh
const RAW = 'https://raw.githubusercontent.com/stampixel/stampixel/drawings/';
// When someone picks a GitHub theme by hand, GitHub rewrites every rule that says "prefers-color-scheme: dark" and drops the
// width from it, so the phone drawing would show everywhere. It skips the phone rule below because there is no space after the colon.
export const picture = (name, alt) => `<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme:dark)" srcset="${RAW}${name}-dark-narrow.svg">
  <source media="(max-width: 600px)" srcset="${RAW}${name}-light-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="${RAW}${name}-dark.svg">
  <img alt="${alt}" src="${RAW}${name}-light.svg" width="100%">
</picture>`;

export const ship = { name: 'cargo', draw: cargo, md: `${picture('cargo', 'A container ship stacked with 12 months of contributions')}

hi, i'm kevin. i like to code things, and lately i've shipped a lot of them.

every box is 10 contributions, stacked in the week they went out.

[linkedin](https://www.linkedin.com/in/kevin--tang/), [twitter](https://x.com/borrasque_) or [email](mailto:kvtang@umich.edu)
` };

// Writes a README, and its four drawings (light and dark, wide and narrow).
export function write(D, v, readme, folder) {
  fs.writeFileSync(readme, v.md);
  if (!v.draw) return;
  fs.mkdirSync(folder, { recursive: true });
  for (const theme of ['light', 'dark']) for (const narrow of [false, true]) {
    const s = v.draw(D, theme, narrow), f = `${v.name}-${theme}${narrow ? '-narrow' : ''}.svg`;
    fs.writeFileSync(path.join(folder, f), s); console.log(f.padEnd(28), Math.round(s.length / 1024) + ' KB');
  }
}
