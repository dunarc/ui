import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

cpSync(path('../../../registry'), path('../dist/registry'), {
    recursive: true,
    filter: (source) => !source.endsWith('.test.ts'),
});

// The starter kits ship as Git has them: never vendor, node_modules, .env or the DunarcUI files kit:setup makes.
// Lock files stay behind too, because a new app resolves the packages of the features it picked.
const root = path('../../..');
const kits = path('../dist/kits');
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'kits'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((file) => file && existsSync(join(root, file)) && !/(?:^|\/)(?:composer\.lock|package-lock\.json)$/.test(file));

rmSync(kits, { recursive: true, force: true });
files.forEach((file) => cpSync(join(root, file), join(kits, file.replace(/^kits\//, ''))));
