// Two-way sync bridge between this local repository folder and GitHub.
//
// Each cycle:
// 1. Local edits (for example from the Studio) are rebuilt and committed.
// 2. New commits on origin/main (direct commits on GitHub) are pulled in.
// 3. After a pull, the site is rebuilt into the repository root so the local
//    files match the source, then the rebuilt files are committed.
// 4. Any commits that are only local are pushed to origin/main.
//
// Run once:     node scripts/bridge.mjs --once
// Keep running: npm run bridge
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const INTERVAL = Math.max(5, Number(process.env.BRIDGE_INTERVAL || 15)) * 1000;
const AUTHOR_NAME = process.env.BRIDGE_AUTHOR_NAME || 'Pradosh Sivaramkumar';
const AUTHOR_EMAIL = process.env.BRIDGE_AUTHOR_EMAIL || '97172287+psxd@users.noreply.github.com';
const once = process.argv.includes('--once');

const run = (cmd, args, inherit = false) =>
  execFileSync(cmd, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: inherit ? 'inherit' : 'pipe',
    env: process.env,
  });

const git = (args) => run('git', args).trim();
const succeeds = (args) => {
  try {
    git(args);
    return true;
  } catch {
    return false;
  }
};
const log = (message) => console.log(`[bridge ${new Date().toLocaleTimeString()}] ${message}`);

const dirty = () => git(['status', '--porcelain']) !== '';

const commitAll = (message) => {
  git(['add', '-A']);
  if (!dirty()) return false;
  run('git', [
    '-c',
    `user.name=${AUTHOR_NAME}`,
    '-c',
    `user.email=${AUTHOR_EMAIL}`,
    'commit',
    '-q',
    '-m',
    message,
  ]);
  return true;
};

const build = () => {
  log('Building the site...');
  run(npm, ['run', 'build:root'], true);
};

/** One sync pass. Returns false when the bridge must stop and wait for a person. */
const cycle = () => {
  run('git', ['fetch', 'origin', 'main']);

  // Local edits: build them into the root first, then commit.
  if (dirty()) {
    log('Local changes found. Rebuilding and committing them.');
    try {
      build();
    } catch {
      log('The build failed. Fix the error, then the bridge will try again.');
      return false;
    }
    if (commitAll('Update site content')) log('Committed local changes.');
  }

  const head = git(['rev-parse', 'HEAD']);
  // FETCH_HEAD holds the tip of origin/main, even when the clone has no remote-tracking ref.
  const remote = git(['rev-parse', 'FETCH_HEAD']);

  if (head !== remote) {
    if (succeeds(['merge-base', '--is-ancestor', 'HEAD', remote])) {
      // Local is behind: fast-forward to the commits on GitHub.
      log('New commits on origin/main. Pulling them.');
      try {
        git(['merge', '--ff-only', remote]);
      } catch {
        log('Could not fast-forward. Merge or rebase by hand, then restart the bridge.');
        return false;
      }
      const changed = git(['diff', '--name-only', head, 'HEAD']).split('\n').filter(Boolean);
      if (changed.includes('package-lock.json') || changed.includes('package.json')) {
        log('Dependencies changed. Running npm ci...');
        run(npm, ['ci'], true);
      }
      // Keep the built root files in this folder equal to the pulled source.
      try {
        build();
      } catch {
        log('The build failed after the pull. Fix the error, then the bridge will try again.');
        return false;
      }
      if (commitAll('Rebuild site output')) log('Committed the rebuilt files.');
    } else if (!succeeds(['merge-base', '--is-ancestor', remote, 'HEAD'])) {
      log('Local and origin/main have different commits. Merge them by hand, then restart the bridge.');
      return false;
    }
  }

  // Push anything that is still only local.
  if (succeeds(['merge-base', '--is-ancestor', remote, 'HEAD'])) {
    if (git(['rev-parse', 'HEAD']) !== git(['rev-parse', 'FETCH_HEAD'])) {
      log('Pushing local commits to origin/main...');
      try {
        git(['push', 'origin', 'HEAD:main']);
        log('Push done.');
      } catch (error) {
        const detail = String(error?.stderr || error?.message || '').trim().split('\n')[0];
        log(`Push failed (${detail || 'no detail'}). The bridge will retry.`);
      }
    }
  }
  return true;
};

if (once) {
  const ok = cycle();
  process.exit(ok ? 0 : 1);
}

let stopping = false;
const stop = () => {
  stopping = true;
  log('Stopping the bridge.');
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

log(`Watching for local edits and new commits on origin/main every ${INTERVAL / 1000}s. Press Ctrl+C to stop.`);
const loop = async () => {
  while (!stopping) {
    try {
      cycle();
    } catch (error) {
      log(`Sync error: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (stopping) break;
    await new Promise((resolve) => setTimeout(resolve, INTERVAL));
  }
};
void loop();
