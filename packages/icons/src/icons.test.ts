// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { isReactive, reactive } from 'vue';
import * as pack from '@dunarc/icons';
import meta from '@dunarc/icons/meta.json';
import { Bell, ChevronDown, ThumbsDown, isDunarcIcon } from '@dunarc/icons';
import { groups } from './drawings.mjs';
import { tags } from './tags.mjs';

const names = Object.values(groups).flatMap((set) => Object.keys(set));

describe('@dunarc/icons', () => {
    it('exports every drawing once, by name', () => {
        expect(new Set(names).size).toBe(names.length);
        expect(meta.icons.map((icon) => icon.name)).toEqual(names);
        names.forEach((name) => expect(isDunarcIcon(pack[name as keyof typeof pack]), name).toBe(true));
    });

    it('has search words only for icons that exist', () => {
        expect(Object.keys(tags).filter((name) => !names.includes(name))).toEqual([]);
        expect(meta.icons.find((icon) => icon.name === 'Bell')?.tags).toContain('notification');
    });

    it('stays a plain component inside reactive data', () => {
        expect(isReactive(reactive({ icon: Bell }).icon)).toBe(false);
    });

    it('draws every icon on the 24 pixel grid, hidden from screen readers', () => {
        for (const name of names) {
            const svg = mount(pack[name as keyof typeof pack] as typeof Bell).find('svg');

            expect(svg.attributes('viewBox')).toBe('0 0 24 24');
            expect(svg.attributes('aria-hidden')).toBe('true');
            expect(svg.attributes('stroke-width')).toBe('1.5');
            expect(svg.element.children.length, name).toBeGreaterThan(0);
        }
    });

    it('takes a stroke width, a colour and a size', () => {
        const svg = mount(Bell, { props: { strokeWidth: 2, color: '#c99a2e', size: 32 } }).find('svg');

        expect(svg.attributes()).toMatchObject({ 'stroke-width': '2', stroke: '#c99a2e', width: '32', height: '32' });
    });

    it('adds the duotone fill only when asked, in the line colour by default', () => {
        expect(mount(Bell).find('g').exists()).toBe(false);

        const fill = mount(Bell, { props: { duotone: true } }).find('g');

        expect(fill.attributes('fill')).toBe('currentColor');
        expect(fill.attributes('style')).toContain('var(--icon-tone-opacity, 0.2)');

        const gold = mount(Bell, { props: { duotone: true, toneColor: '#c99a2e', toneOpacity: 0.5 } }).find('g');

        expect(gold.attributes('fill')).toBe('#c99a2e');
        expect(gold.attributes('style')).toContain('opacity: 0.5');
    });

    it('draws arrows and simple marks the same in both styles', () => {
        expect(ChevronDown.hasTone).toBe(false);
        expect(mount(ChevronDown, { props: { duotone: true } }).find('g').exists()).toBe(false);
    });

    it('keeps groups inside a drawing', () => {
        expect(mount(ThumbsDown).find('g').attributes('transform')).toBe('matrix(1 0 0 -1 0 24)');
    });

    it('becomes a picture with its own name when it has a label', () => {
        const svg = mount(Bell, { attrs: { 'aria-label': 'Notifications', class: 'size-5' } }).find('svg');

        expect(svg.attributes('role')).toBe('img');
        expect(svg.attributes('aria-hidden')).toBeUndefined();
        expect(svg.classes()).toEqual(expect.arrayContaining(['dunarc-icon', 'dunarc-icon-bell', 'size-5']));
    });
});
