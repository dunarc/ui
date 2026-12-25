// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { XNavMenu } from './nav-menu';
import type { XNavItem } from './nav-menu';
import { XSidebarNav } from './sidebar';

const items: XNavItem[] = [
    { label: 'Introduction', href: '/docs' },
    {
        label: 'Components',
        children: [
            { label: 'Button', href: '/docs/button' },
            {
                label: 'Forms',
                children: [
                    { label: 'Input', href: '/docs/forms/input' },
                    { label: 'Select', href: '/docs/forms/select' },
                ],
            },
            { label: 'Tooltip', href: '/docs/tooltip', badge: 'New' },
        ],
    },
    { label: 'Theming', children: [{ label: 'Colours', href: '/docs/theming/colours' }] },
];

const wrappers: VueWrapper[] = [];

function show(props: Record<string, unknown>, slots?: Record<string, unknown>) {
    const wrapper = mount(XNavMenu, { props: { items, current: '/docs/forms/select', ...props }, slots: slots as never, attachTo: document.body });
    wrappers.push(wrapper);

    return wrapper;
}

const rows = () => [...document.querySelectorAll<HTMLElement>('[data-nav-row]')];
const row = (label: string) => rows().find((element) => (element.getAttribute('aria-label') ?? element.textContent!.trim()).startsWith(label))!;
const press = (key: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
});

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('XNavMenu', () => {
    it('opens every parent above the current page, and marks only that link', async () => {
        show({});
        await flushPromises();

        expect(rows().map((element) => element.textContent!.trim())).toEqual(['Introduction', 'Components', 'Button', 'Forms', 'Input', 'Select', 'TooltipNew', 'Theming']);
        expect([...document.querySelectorAll('[aria-current=page]')].map((element) => element.textContent!.trim())).toEqual(['Select']);
        expect(row('Components').getAttribute('aria-expanded')).toBe('true');
        expect(row('Theming').getAttribute('aria-expanded')).toBe('false');
    });

    it('opens the parents of a new page and leaves the others open', async () => {
        const wrapper = show({});
        await wrapper.setProps({ current: '/docs/theming/colours' });
        await flushPromises();

        expect(row('Theming').getAttribute('aria-expanded')).toBe('true');
        expect(row('Forms').getAttribute('aria-expanded')).toBe('true');
    });

    it('draws a dark bar beside the current child for a line', async () => {
        show({});
        await flushPromises();

        const forms = row('Forms').closest('li')!;

        expect(forms.parentElement!.querySelectorAll(':scope > li > .bg-foreground')).toHaveLength(1);
        expect(row('Select').closest('li')!.querySelector(':scope > .bg-foreground')).not.toBeNull();
    });

    it('darkens the path from the top down to the current child for curves', async () => {
        show({ indicator: 'curve' });
        await flushPromises();

        const children = [...row('Button').closest('ul')!.querySelectorAll(':scope > li')];
        const dark = children.map((child) => child.querySelectorAll(':scope > .bg-foreground, :scope > .border-foreground').length);

        // Button: dark trail. Forms: dark elbow. Tooltip, the last: a grey elbow with no line below it.
        expect(dark).toEqual([1, 1, 0]);
        expect(children[2]!.querySelectorAll(':scope > span')).toHaveLength(1);
    });

    it('draws only the path to the current page when branches is current', async () => {
        show({ indicator: 'arrow', branches: 'current' });
        await flushPromises();

        const children = [...row('Button').closest('ul')!.querySelectorAll(':scope > li')];

        const pieces = (child: Element) => [...child.querySelectorAll(':scope > span, :scope > svg')];

        // Button: the dark line. Forms: the arrow, one stroke. Tooltip: nothing.
        expect(children.map((child) => pieces(child).length)).toEqual([1, 1, 0]);
        expect(children.flatMap(pieces).every((piece) => /foreground/.test(piece.getAttribute('class')!))).toBe(true);
        expect(children[1]!.querySelectorAll(':scope > svg path')).toHaveLength(1);
    });

    it('draws one stroke for a hook', async () => {
        show({ indicator: 'hook' });
        await flushPromises();

        expect(document.querySelectorAll('ul > svg')).toHaveLength(2);
        expect(row('Button').closest('li')!.querySelectorAll(':scope > span')).toHaveLength(0);
    });

    it('moves with the arrow keys and opens and closes parents', async () => {
        show({ current: '/docs' });
        await flushPromises();

        row('Introduction').focus();
        press('ArrowDown');
        expect(document.activeElement).toBe(row('Components'));

        press('ArrowRight');
        await flushPromises();
        expect(row('Components').getAttribute('aria-expanded')).toBe('true');

        press('ArrowDown');
        press('ArrowLeft');
        expect(document.activeElement).toBe(row('Components'));

        press('ArrowLeft');
        await flushPromises();
        expect(row('Components').getAttribute('aria-expanded')).toBe('false');

        press('End');
        expect(document.activeElement).toBe(row('Theming'));
    });

    it('tells the page which link was clicked', async () => {
        const wrapper = show({ current: '/docs' });
        await flushPromises();

        document.addEventListener('click', (event) => event.preventDefault(), { once: true });
        row('Introduction').click();

        expect(wrapper.emitted('navigate')).toEqual([[items[0]]]);
    });

    it('puts the action slot at the end of links', async () => {
        show({}, { action: ({ item }: { item: XNavItem }) => (item.label === 'Select' ? h('button', { type: 'button' }, 'Edit') : null) });
        await flushPromises();

        expect([...document.querySelectorAll('button')].filter((button) => button.textContent === 'Edit')).toHaveLength(1);
    });

    it('shows a square in a link\'s colour where its icon would be', async () => {
        show({ items: [{ label: 'Brand refresh', href: '/projects/HAL-142', color: '#1F6FCF' }], current: '/projects/HAL-142' });
        await flushPromises();

        const square = row('Brand refresh').querySelector<HTMLElement>('[aria-hidden=true] > span')!;

        expect(['#1F6FCF', 'rgb(31, 111, 207)']).toContain(square.style.background);
    });

    it('marks the row under the pointer for the highlight that follows it, stays on it across a gap, and lets go when the pointer leaves', async () => {
        show({});
        await flushPromises();

        const nav = document.querySelector('nav')!;
        const over = (element: Element) => element.dispatchEvent(new Event('pointerover', { bubbles: true }));
        const marked = () => rows().filter((element) => element.hasAttribute('data-highlighted'));

        over(row('Tooltip'));
        expect(marked()).toEqual([row('Tooltip')]);

        over(row('Tooltip').closest('ul')!);
        expect(marked()).toEqual([row('Tooltip')]);

        nav.dispatchEvent(new Event('pointerleave'));
        expect(marked()).toEqual([]);
    });

    it('shows a round dot in its colour for a link with a dot', async () => {
        show({ items: [{ label: 'Failed payments', href: '/admin/payments', dot: '#C92A2A' }], current: '/admin' });
        await flushPromises();

        const dot = row('Failed payments').querySelector<HTMLElement>('[aria-hidden=true] > span')!;

        expect(['#C92A2A', 'rgb(201, 42, 42)']).toContain(dot.style.background);
        expect(dot.className).toContain('rounded-full');
    });

    it('shows icons and a menu to the side when collapsed', async () => {
        show({ collapsed: true });
        await flushPromises();

        expect(rows().map((element) => element.getAttribute('aria-label') ?? element.textContent!.trim())).toEqual(['Introduction', 'Components', 'Theming']);
        expect(row('Components').getAttribute('aria-haspopup')).toBe('menu');
    });

    it('runs the sidebar', async () => {
        const wrapper = mount(XSidebarNav, { props: { groups: [{ items }], current: '/docs/tooltip', label: 'Main' }, attachTo: document.body });
        wrappers.push(wrapper);
        await flushPromises();

        expect(document.querySelector('[aria-current=page]')!.textContent!.trim()).toBe('TooltipNew');
    });
});
