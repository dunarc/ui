// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h } from 'vue';
import { XBreadcrumb } from './breadcrumb';
import type { XBreadcrumbItem } from './breadcrumb';
import { XPageBack } from './page-back';

const wrappers: VueWrapper[] = [];

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
});

function crumbs(props: InstanceType<typeof XBreadcrumb>['$props']) {
    const wrapper = mount(XBreadcrumb, { props, attachTo: document.body });
    wrappers.push(wrapper);

    return wrapper;
}

function back(props: InstanceType<typeof XPageBack>['$props']) {
    wrappers.push(mount(XPageBack, { props, attachTo: document.body }));
}

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

const path = (count: number): XBreadcrumbItem[] => Array.from({ length: count }, (_, index) => ({ title: `Level ${index + 1}`, ...(index < count - 1 && { href: `/${index + 1}` }) }));
const items = () => [...document.querySelectorAll('ol > li')];
const menus = () => [...document.querySelectorAll('ol > li > button')].map((button) => button.getAttribute('aria-label'));

describe('XBreadcrumb', () => {
    it('marks the last item as the current page', () => {
        crumbs({ items: path(3) });

        expect(document.querySelector('[aria-current=page]')!.textContent!.trim()).toBe('Level 3');
        expect(document.querySelectorAll('a')).toHaveLength(2);
    });

    it('shows an item without a link as text', () => {
        crumbs({ items: [{ title: 'Settings' }, { title: 'Team', href: '/team' }, { title: 'Invite' }] });

        expect([...document.querySelectorAll('a')].map((link) => link.textContent!.trim())).toEqual(['Team']);
    });

    it('folds the middle of a deep path into a menu on wide screens', () => {
        crumbs({ items: path(6) });

        // Phones: four levels above the parent. Wide screens: levels 2 to 4.
        expect(menus()).toEqual(['4 more pages', '3 more pages']);

        const classes = (item: Element) => item.className.split(' ');
        const wide = items().filter((item) => !classes(item).includes('sm:hidden') && (!classes(item).includes('hidden') || classes(item).includes('sm:flex')));

        expect(wide.map((item) => item.textContent!.trim())).toEqual(['Level 1', '', 'Level 5', 'Level 6']);
    });

    it('folds nothing on wide screens up to max', async () => {
        const wrapper = crumbs({ items: path(4) });

        expect(menus()).toEqual(['2 more pages']);

        await wrapper.setProps({ items: path(5), max: 5 });
        expect(menus()).toEqual(['3 more pages']);

        await wrapper.setProps({ items: path(2) });
        expect(menus()).toEqual([]);
    });

    it('lists the folded pages in the menu', async () => {
        crumbs({ items: path(6) });

        const wideMenu = [...document.querySelectorAll<HTMLButtonElement>('ol > li > button')][1]!;

        wideMenu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await flushPromises();

        expect([...document.querySelectorAll('[role=menuitem]')].map((item) => item.textContent!.trim())).toEqual(['Level 2', 'Level 3', 'Level 4']);

        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await flushPromises();
    });

    it('keeps the title of an icon-only item for screen readers', () => {
        crumbs({ items: [{ title: 'Home', href: '/', icon: { render: () => h('svg') }, iconOnly: true }, { title: 'Customers' }] });

        expect(document.querySelector('a .sr-only')!.textContent).toBe('Home');
        expect(document.querySelector('a svg')).not.toBeNull();
    });
});

describe('XPageBack', () => {
    it('is a named link with an href, and a button without one', () => {
        back({ label: 'Back to customers', href: '/customers' });

        expect(document.querySelector('a')!.getAttribute('aria-label')).toBe('Back to customers');

        back({ label: 'Back' });

        expect(document.querySelector('button')!.getAttribute('aria-label')).toBe('Back');
    });

    it('shows its text as a button or a quiet link', () => {
        back({ label: 'Customers, back to the list', href: '/customers', text: 'Customers' });
        back({ label: 'Back', text: 'All customers', variant: 'link' });

        expect(document.querySelector('a')!.textContent!.trim()).toBe('Customers');
        expect(document.querySelector('button')!.textContent!.trim()).toBe('All customers');
        expect(document.querySelector('button')!.getAttribute('type')).toBe('button');
    });
});
