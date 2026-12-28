// Build the static site for GitHub Pages and copy it into the repository root.
// GitHub Pages is set to "Deploy from a branch: main / (root)", so the root
// files (index.html, paper1.html, 404.html, _astro/, favicon.svg) are the site.
import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

// Project site URL for psxd/portfolio. Override with SITE_URL / BASE_PATH if needed.
const SITE_URL = process.env.SITE_URL || 'https://psxd.github.io';
const BASE_PATH = process.env.BASE_PATH || 'portfolio';

rmSync(dist, { recursive: true, force: true });
execFileSync('npm', ['run', 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SITE_URL, BASE_PATH },
});

// Remove the old generated pages at the root. The project has no hand-written
// .html files at the root, so every root .html file is build output.
for (const name of readdirSync(root)) {
  if (name.endsWith('.html')) rmSync(join(root, name));
}
rmSync(join(root, '_astro'), { recursive: true, force: true });

// Copy the new build to the root, and skip Jekyll so the _astro/ folder is served.
for (const name of readdirSync(dist)) {
  cpSync(join(dist, name), join(root, name), { recursive: true });
}
writeFileSync(join(root, '.nojekyll'), '');

console.log('Site copied to the repository root. Commit the changed files and push to main.');
