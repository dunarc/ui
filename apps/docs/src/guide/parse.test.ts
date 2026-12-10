import { globSync, readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import registry from '../../../../registry/registry.json';
import { parseGuide } from './parse';
import type { GuideBlock } from './types';

const read = (name: string) => readFileSync(`registry/x/${name}/${name}.md`, 'utf8');
// Core items have no component page.
const names = registry.items.filter((item) => item.category !== 'Core').map((item) => item.name);

it('gives component guides their headings', () => {
    const { title, description, blocks } = parseGuide(read('drawer'), { component: true, links: { XDrawer: '/components/drawer', XDialog: '/components/dialog' } });

    expect(title).toBe('XDrawer');
    expect(description).toBe('A panel that slides in from the side, for filters, details or a form that keeps the page in view.');
    expect(blocks.map((block) => (block.type === 'heading' ? block.text : block.type)).slice(0, 7)).toEqual(['Use', 'code', 'Props', 'table', 'text', 'text', 'Edge to edge']);
    expect(blocks.at(-1)).toMatchObject({ parts: expect.arrayContaining([{ type: 'link', text: 'XDialog', href: '/components/dialog' }]) });
});

it('keeps an instruction that leads into code next to the code', () => {
    const { description, blocks } = parseGuide(read('toast'), { component: true });

    expect(description).toBe('A short message about something that just happened. Several stack like cards, and open into a list on hover. Built on Sonner.');
    expect(blocks[1]).toMatchObject({ type: 'text', parts: [{ text: 'Put ' }, { type: 'code', text: '<XToaster />' }, { text: ' once in the layout, then:' }] });
});

it.each(names)('%s has a guide the site can show, and a demo', (name) => {
    const { blocks } = parseGuide(read(name), { component: true });
    const ids = blocks.flatMap((block) => (block.type === 'heading' ? [block.id] : []));

    expect(blocks.some((block) => block.type === 'code')).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(readdirSync('apps/docs/src/components/demos')).toContain(`${name}.vue`);
});

it.each(globSync('apps/docs/src/components/examples/*/*.vue'))('%s runs the code its guide shows', (file) => {
    const [name, id] = file.replace('.vue', '').split('/').slice(-2) as [string, string];
    const { blocks } = parseGuide(read(name), { component: true });
    const heading = blocks.findIndex((block) => block.type === 'heading' && block.id === id);
    const code = blocks.find((block, index) => index > heading && block.type === 'code') as Extract<GuideBlock, { type: 'code' }>;
    const squash = (text: string) => text.replace(/\s+/g, ' ');

    expect(heading).toBeGreaterThan(-1);
    expect(squash(readFileSync(file, 'utf8'))).toContain(squash(code.code));
});
