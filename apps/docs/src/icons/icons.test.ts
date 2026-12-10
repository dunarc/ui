import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { byName, groups, icon, icons, matches, relatedTo, svgCode, vueCode } from './data';
import { readIconUses } from './uses';

const plain = { duotone: false, size: 24, stroke: 1.5, color: '' };

describe('icon pages', () => {
    it('puts every icon in one group, each with its own address', () => {
        expect(groups.flatMap((group) => group.icons)).toHaveLength(icons.length);
        expect(new Set(groups.map((group) => group.href)).size).toBe(groups.length);
        expect(groups.find((group) => group.title === 'Arrows and chevrons')?.href).toBe('/icons/all/arrows');
    });

    it('finds icons by name and by the words people use for them', () => {
        const found = (query: string) => icons.filter((item) => matches(item, query)).map((item) => item.name);

        expect(found('trash')).toContain('Trash');
        expect(found('delete')).toContain('Trash');
        expect(found('arrow up')).toEqual(expect.arrayContaining(['ArrowUp', 'ArrowUpRight']));
        expect(found('zzz')).toEqual([]);
        expect(found('')).toHaveLength(icons.length);
    });

    it('suggests related icons, never the icon itself', () => {
        const related = relatedTo(icon('Bell'), 12);

        expect(related).toHaveLength(12);
        expect(related.slice(0, 2).map((item) => item.name)).toEqual(['BellRing', 'BellDot']);
        expect(related).not.toContain(icon('Bell'));
    });

    it('writes only the props that differ from the defaults', () => {
        expect(vueCode(icon('Bell'), plain)).toBe("import { Bell } from '@dunarc/icons';\n\n<Bell />");
        expect(vueCode(icon('Bell'), { ...plain, duotone: true, size: 32 })).toContain('<Bell duotone :size="32" />');
        expect(vueCode(icon('Bell'), { duotone: true, size: 32, stroke: 2, color: '#e5322d' })).toContain('<Bell\n    duotone\n    :size="32"\n    :stroke-width="2"\n    color="#e5322d"\n/>');
        // Arrows have no fill, so duotone would do nothing.
        expect(vueCode(icon('ArrowUp'), { ...plain, duotone: true })).toContain('<ArrowUp />');
    });

    it('gives an SVG with the chosen look', () => {
        const svg = svgCode(icon('Bell'), { duotone: true, size: 32, stroke: 2, color: '#e5322d' });

        expect(svg).toContain('width="32"');
        expect(svg).toContain('stroke="#e5322d" stroke-width="2"');
        expect(svg).toContain('<g fill="#e5322d" stroke="none" opacity="0.35">');
    });

    it('reads which components use each icon from the icon map', () => {
        const uses = readIconUses(readFileSync(new URL('../../../../registry/x/lib/icons.ts', import.meta.url), 'utf8'));

        expect(uses.Close?.[0]).toEqual({ key: 'close', where: 'Dialog, Drawer, Alert, Toast, and more' });
        expect(uses.Image?.map((use) => use.key)).toEqual(['image']);
        expect(Object.keys(uses).filter((name) => !byName.has(name))).toEqual([]);
    });
});
