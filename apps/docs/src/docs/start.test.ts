import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { add, update } from '../../../../packages/cli/src/commands';
import { write } from '../../../../packages/cli/src/project';
import { manualSteps } from './start';

it('gives manual steps that the add command accepts', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'dunarc-'));
    const options = { install: false, version: '0.0.0', replace: () => false };

    write(cwd, 'package.json', JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }));
    manualSteps.flatMap((step) => step.codes ?? []).forEach(({ filename, code }) => write(cwd, filename, code));

    expect((await add(cwd, ['button'], options)).added).toEqual(['core', 'loaders', 'button']);
    expect(['src/x/base.css', 'src/components/x/lib/define-config.ts', 'src/components/x/button/XButton.vue'].every((path) => existsSync(join(cwd, path)))).toBe(true);
    expect((await update(cwd, [], options)).written).toEqual([]);
});
