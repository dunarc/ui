import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG_FILE } from './brand';

/** Folders that hold what was installed or built, never an app of your own. */
const skipped = new Set(['node_modules', 'vendor', 'dist', 'build', 'public', 'storage']);

/** Enough for apps/web or clients/shop/web. */
const depth = 3;

/** Stops a server started somewhere huge, such as a home folder, from reading all of it. */
const limit = 2000;

/**
 * The folders set up with DunarcUI: "." when the root is one, otherwise those below it.
 * A monorepo opened at its root has them in subfolders.
 */
export function findApps(root: string): string[] {
    if (existsSync(join(root, CONFIG_FILE))) {
        return ['.'];
    }

    const found: string[] = [];
    const waiting = [''];

    for (let looked = 0; waiting.length > 0 && looked < limit; looked++) {
        const folder = waiting.shift()!;

        if (folder && existsSync(join(root, folder, CONFIG_FILE))) {
            found.push(folder);
            continue;
        }

        if (folder.split('/').length >= depth && folder) {
            continue;
        }

        let entries;

        try {
            entries = readdirSync(join(root, folder), { withFileTypes: true });
        } catch {
            // A folder that cannot be read has no app for us.
            continue;
        }

        waiting.push(...entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !skipped.has(entry.name)).map((entry) => (folder ? `${folder}/${entry.name}` : entry.name)));
    }

    return found.sort();
}
