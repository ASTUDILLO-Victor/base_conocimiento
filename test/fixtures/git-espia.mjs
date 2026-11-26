// A git for the builder's tests (KB_GIT, SC-2026-011): notes in GIT_ESPIA_LOG the GitLab token its environment got and
// its arguments, one line each, and runs the real git with them.
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (process.env.GIT_ESPIA_LOG) appendFileSync(process.env.GIT_ESPIA_LOG, `${process.env.KB_GITLAB_TOKEN ?? '-'}\t${args.join(' ')}\n`);
const result = spawnSync('git', args, { stdio: 'inherit', windowsHide: true });
process.exit(result.status ?? 1);
