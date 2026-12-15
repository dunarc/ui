import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NAME } from './brand';

function inTempFolder(files: Record<string, string>, command: string[]): ReturnType<typeof spawnSync> & { stdout: string } {
    const cwd = mkdtempSync(join(tmpdir(), `${NAME}-`));

    try {
        Object.entries(files).forEach(([name, content]) => writeFileSync(join(cwd, name), content));

        return spawnSync('git', command, { cwd, encoding: 'utf8' });
    } finally {
        rmSync(cwd, { recursive: true, force: true });
    }
}

/** Puts the library's changes into an edited file. Undefined when both changed the same lines. */
export function merge(mine: string, original: string, library: string): string | undefined {
    const { status, stdout } = inTempFolder({ mine, original, library }, ['merge-file', '-p', 'mine', 'original', 'library']);

    return status === 0 ? stdout : undefined;
}

/** The changes that turn one text into the other, without Git's file headers. */
export function difference(from: string, to: string): string {
    const { stdout } = inTempFolder({ from, to }, ['diff', '--no-index', '--no-color', '--no-ext-diff', 'from', 'to']);

    return (stdout ?? '').replace(/^[\s\S]*?(?=^@@)/m, '');
}

const downloads = new Map<string, string | undefined>();

/** Downloads a published version once. Undefined when that is not possible, such as offline. */
function download(spec: string): string | undefined {
    const cwd = mkdtempSync(join(tmpdir(), `${NAME}-`));
    // The time limit keeps a slow network from hanging the command, or the MCP server.
    const options = { cwd, encoding: 'utf8', shell: process.platform === 'win32', timeout: 60_000 } as const;

    process.on('exit', () => rmSync(cwd, { recursive: true, force: true }));

    const packed = spawnSync('npm', ['pack', spec, '--silent', '--ignore-scripts'], options);
    const archive = packed.stdout?.trim().split('\n').at(-1);

    return packed.status === 0 && archive && spawnSync('tar', ['-xzf', archive], options).status === 0 ? join(cwd, 'package/dist/registry') : undefined;
}

/** A library file as it was in a published version, such as dunarc@0.1.0. */
export function publishedFile(spec: string, source: string): string | undefined {
    if (!downloads.has(spec)) {
        downloads.set(spec, download(spec));
    }

    const folder = downloads.get(spec);
    const path = folder && join(folder, source);

    return path && existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}
