import { existsSync, globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { completePicks, featureList, type Kit } from '../../../../packages/cli/src/kit';
import { kitDocPages } from './docs';

const kit = JSON.parse(readFileSync('kits/saas/kit.json', 'utf8')) as Kit;
const files = globSync('apps/docs/src/kits/docs/saas/*.md').sort();
/** Every setting the kit reads. Laravel's own MAIL_ and AWS_ ones are in there too. */
const settings = [...globSync('kits/saas/config/*.php'), 'kits/saas/.env.example', 'kits/saas/kit.json'].map((file) => readFileSync(file, 'utf8')).join('\n') + readFileSync('kits/saas/README.md', 'utf8');
const commands = globSync('kits/saas/app/Console/Commands/*.php').map((file) => readFileSync(file, 'utf8')).join('\n');

it('has a menu entry for each page', () => {
    expect(globSync('apps/docs/src/kits/docs/*/*.md').sort()).toEqual(kitDocPages.map(({ file }) => `apps/docs/src/kits/${file}`).sort());
});

it.each(files)('%s only names what the kit has', (file) => {
    const text = readFileSync(file, 'utf8');

    for (const [, path] of text.matchAll(/`((?:app|config|routes|resources|tests)\/[\w./-]+)`/g)) {
        // The new app's sign-in layout is the one that was picked, so the kit has it under another name.
        // The CLI writes the `x` folders, so they are not in the kit's own files.
        if (!path!.includes('/x/')) {
            expect(existsSync(`kits/saas/${path}`), path).toBe(true);
        }
    }

    for (const [, command] of text.matchAll(/artisan my-app:([a-z:-]+)/g)) {
        expect(commands, command).toContain(`app:${command}`);
    }

    // The webhooks page makes a setting of its own for its example.
    for (const [name] of text.matchAll(/\b[A-Z]+(?:_[A-Z]+)+\b/g)) {
        if (name !== 'GITHUB_WEBHOOK_SECRET') {
            expect(settings, name).toContain(name);
        }
    }

    for (const [, features] of text.matchAll(/--with ([a-z,]+)/g)) {
        expect(() => completePicks(kit, { features: featureList(features!) })).not.toThrow();
    }

    for (const [, href] of text.matchAll(/\]\((\/starter-kits\/[\w-]+\/docs[\w/-]*)\)/g)) {
        expect(kitDocPages.map((page) => page.href)).toContain(href);
    }
});
