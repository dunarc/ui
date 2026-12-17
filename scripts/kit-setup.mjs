// Adds DunarcUI to a starter kit in kits/, with the CLI built from this repo, so the kit runs and can be checked.
// The files it writes are ignored by Git: the registry stays the only copy of the components.
// Usage: npm run kit:setup [saas]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const name = process.argv[2] ?? 'saas';
const cwd = fileURLToPath(new URL(`../kits/${name}`, import.meta.url));
const cli = fileURLToPath(new URL('../packages/cli/dist/index.js', import.meta.url));
const kit = JSON.parse(readFileSync(`${cwd}/kit.json`, 'utf8'));
const parts = [...Object.values(kit.features), ...Object.values(kit.choices).flatMap((choice) => Object.values(choice.options))];
const components = [...new Set([...kit.components, ...parts.flatMap((part) => part.components ?? [])])];
const theme = Object.entries(kit.theme ?? {}).flatMap(([key, value]) => [`--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, String(value)]);
const dunarc = (...args) => execFileSync('node', [cli, ...args], { cwd, stdio: 'inherit' });

dunarc('init', '--yes', '--force', ...theme);
dunarc('add', ...components);
