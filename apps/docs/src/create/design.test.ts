import { expect, it } from 'vitest';
import { decodePreset, encodePreset } from '../../../../packages/cli/src/preset';
import { choices, hardToRead, projectCommands, projectPrompt, settings, shown, shuffled, startDesign, withChoice, type Setting } from './design';

it('can put every choice in a code', () => {
    for (const setting of settings) {
        for (const { value } of choices[setting]) {
            const design = withChoice({ ...startDesign, primary: '#14a8a0' }, setting, value);

            expect(decodePreset(encodePreset(design)), `${setting} ${value}`).toEqual({ primary: undefined, headingFont: undefined, ...design });
        }
    }
});

it('gives a style its own shape', () => {
    expect(withChoice(startDesign, 'style', 'block')).toMatchObject({ style: 'block', radius: 0, height: 44, font: 'geist' });
});

it('names choices, and sizes that are not in the list', () => {
    expect(shown(startDesign, 'primary')).toBe('Neutral');
    expect(shown({ ...startDesign, primary: '#123456' }, 'primary')).toBe('#123456');
    expect(shown({ ...startDesign, radius: 19 }, 'radius')).toBe('19px');
});

it('keeps locked settings when shuffling', () => {
    const locked = new Set<Setting>(['radius', 'primary']);

    for (let turn = 0; turn < 30; turn++) {
        expect(shuffled({ ...startDesign, radius: 3 }, locked)).toMatchObject({ radius: 3, primary: undefined });
    }
});

it('writes commands that work when pasted', () => {
    const code = encodePreset(startDesign);

    expect(projectCommands(startDesign, { isNew: true, template: 'vite', all: true }, 'pnpm')).toEqual([`pnpm dlx dunarc create my-app --vite --preset ${code} --all`]);
    expect(projectCommands(startDesign, { isNew: false, template: 'vite', all: true })).toEqual([`npx dunarc init --preset ${code}`, 'npx dunarc add --all']);
    expect(projectCommands(startDesign, { isNew: true, template: 'laravel', all: false, indent: 2 })).toEqual([`npx dunarc create my-app --laravel --preset ${code} --indent 2`]);
    expect(projectCommands(startDesign, { isNew: true, template: 'nuxt', all: true, indent: 'tabs' })).toEqual([`npx dunarc create my-app --nuxt --preset ${code} --indent tabs --all`]);
    expect(projectPrompt(startDesign, { isNew: false, template: 'vite', all: false })).toContain(`\`npx dunarc init --preset ${code}\``);
});

it('warns about text that is hard to read, and needs a brand color for it', () => {
    const teal = withChoice(withChoice(startDesign, 'primary', '#14a8a0'), 'primaryText', 'white');

    expect(hardToRead(teal)).toContain('2.9');
    expect(hardToRead({ ...teal, primaryText: 'auto' })).toBeUndefined();
    expect(withChoice(teal, 'primary', '').primaryText).toBe('auto');
});
