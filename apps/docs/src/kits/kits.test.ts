import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { completePicks, featureList, type Kit } from '../../../../packages/cli/src/kit';
import { brands } from '../site/brandLogos';
import { demoScreens } from './demo';
import { filterOptions, fits, kits, noFilters } from './kits';
import { billingNames, dashboardNames, layoutNames, projectName, saasCommand, saasFeatures, startPicks, type SaasPicks } from './saas';
import { saasGuides } from './saasGuides';

const kit = JSON.parse(readFileSync('kits/saas/kit.json', 'utf8')) as Kit;
const readme = readFileSync('kits/saas/README.md', 'utf8');
const command = (picks: Partial<SaasPicks> = {}, manager?: 'pnpm') => saasCommand({ ...startPicks(), ...picks }, manager).join(' ');

describe('the list', () => {
    const saas = kits[0]!;

    it('finds kits by their words and what they come with', () => {
        expect(fits(saas, 'saas teams', noFilters())).toBe(true);
        expect(fits(saas, 'recipes', noFilters())).toBe(false);
        expect(fits(saas, '', { ...noFilters(), kind: ['Business', 'SaaS'] })).toBe(true);
        expect(fits(saas, '', { ...noFilters(), extras: ['Teams', 'Payments'] })).toBe(true);
        expect(fits(saas, '', { ...noFilters(), stack: ['React'] })).toBe(false);
    });

    it('counts what each choice would leave', () => {
        const count = (key: 'kind' | 'extras', filters = noFilters()) => Object.fromEntries(filterOptions(kits, key, '', filters).map(({ value, count }) => [value, count]));

        expect(count('extras')).toMatchObject({ Teams: 2, Payments: 1 });
        // A second kind adds to the list, so its count does not depend on the first.
        expect(count('kind', { ...noFilters(), kind: ['SaaS'] })).toEqual({ SaaS: 1, Business: 1 });
        expect(count('kind', { ...noFilters(), extras: ['Payments'] })).toEqual({ SaaS: 1, Business: 0 });
    });
});

describe('the command', () => {
    it('names every choice', () => {
        expect(command()).toBe('npx dunarc@latest create my-app --kit saas --with teams --billing stripe --dashboard-layout sidebar --auth-layout split --ids increments --indent 4 --demo');
        expect(command({ features: ['admin', 'teams', 'webhooks'], billing: 'none', name: 'Acme Shop', ids: 'uuid', indent: 'tabs', demo: false }, 'pnpm')).toBe(
            'pnpm dlx dunarc@latest create acme-shop --kit saas --with teams,webhooks,admin --dashboard-layout sidebar --auth-layout split --ids uuid --indent tabs --no-demo',
        );
    });

    it('says none, or nothing, when no feature is picked', () => {
        expect(command({ features: [], billing: 'none' })).toContain('--kit saas --with none --dashboard-layout');
        // Payments bring webhooks along.
        expect(command({ features: ['webhooks'], billing: 'paddle' })).toContain('--kit saas --billing paddle --dashboard-layout');
    });

    it('makes a name the command takes', () => {
        expect(projectName('  Ọja & Co. ')).toBe('ja-co');
        expect(projectName('!!')).toBe('my-app');
    });

    it('offers what the kit has, and nothing else', () => {
        expect([...saasFeatures, 'billing'].sort()).toEqual(Object.keys(kit.features).sort());
        expect(Object.keys(billingNames).filter((name) => name !== 'none').sort()).toEqual(Object.keys(kit.choices.billing!.options).sort());
        expect(Object.keys(dashboardNames).sort()).toEqual(Object.keys(kit.choices['dashboard-layout']!.options).sort());
        expect(Object.keys(layoutNames).sort()).toEqual(Object.keys(kit.choices['auth-layout']!.options).sort());
        expect(completePicks(kit, { features: featureList('none') }).features).toEqual([]);
    });
});

describe('the setup guides', () => {
    it('use the settings and commands the README has', () => {
        const code = saasGuides('app').flatMap((guide) => guide.steps.flatMap((step) => step.blocks.flatMap((block) => ('code' in block ? block.code.split('\n') : []))));

        for (const line of code.filter((item) => !item.startsWith('cd '))) {
            const known = /^[A-Z_]+=/.test(line) ? line.split('=')[0]! : line;

            expect(readme, line).toContain(known);
        }
    });
});

describe('the pictures', () => {
    it('are there in light and dark', () => {
        const files = readdirSync('apps/docs/public/images/kits/saas');
        const needed = demoScreens.flatMap(({ name, phone }) => [name, `${name}-small`, ...(phone ? [`${name}-phone`] : [])]);

        for (const name of needed) {
            expect(files).toEqual(expect.arrayContaining([`${name}-light.webp`, `${name}-dark.webp`]));
        }

        expect(files.filter((file) => file.endsWith('-light.webp')).length * 2).toBe(files.length);
    });

    it('have a logo for each payment provider', () => {
        expect(Object.keys(kit.choices.billing!.options).every((name) => name in brands)).toBe(true);
        expect(existsSync('apps/docs/public/images/kits/saas/overview-light.webp')).toBe(true);
    });
});
