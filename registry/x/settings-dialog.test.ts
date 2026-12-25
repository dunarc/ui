// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { XSettingsDialog, XSettingsSection } from './settings-dialog';
import type { XSettingsGroup } from './settings-dialog';

const groups: XSettingsGroup[] = [
    {
        label: 'Account',
        items: [
            { id: 'profile', label: 'Profile', description: 'How you appear to your team.', href: '/settings/profile' },
            { id: 'security', label: 'Security', description: 'Password and devices.', href: '/settings/security', keywords: ['password'] },
        ],
    },
    { label: 'Workspace', items: [{ id: 'members', label: 'Members', badge: 8 }] },
];

const wrappers: VueWrapper[] = [];

beforeAll(() => {
    // jsdom has no ResizeObserver, which the menu's gliding highlight watches the menu with.
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
});

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.body.innerHTML = '';
});

/** A page that keeps the dialog's open state and section, as an app would. */
function show(props: Record<string, unknown> = {}, start = 'profile') {
    const open = ref(true);
    const section = ref(start);
    const blocked = ref(0);
    const Page = defineComponent(() => () =>
        h(
            XSettingsDialog,
            {
                groups,
                open: open.value,
                'onUpdate:open': (value: boolean) => (open.value = value),
                section: section.value,
                'onUpdate:section': (value: string) => (section.value = value),
                onBlocked: () => blocked.value++,
                ...props,
            },
            {
                profile: () => h(XSettingsSection, { title: 'Your name' }, { default: () => h('p', 'Profile form'), actions: () => h('button', 'Change') }),
                default: ({ item }: { item: { label: string } }) => h('p', `Default for ${item.label}`),
                footer: ({ item }: { item: { id: string } }) => h('p', { 'data-footer': '' }, `Footer for ${item.id}`),
            },
        ),
    );
    wrappers.push(mount(Page, { attachTo: document.body }));

    return { open, section, blocked };
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
const items = () => [...document.querySelectorAll<HTMLElement>('[data-settings-item]')];
const item = (label: string) => items().find((row) => row.textContent?.includes(label))!;
const search = () => document.querySelector<HTMLInputElement>('input[type="search"]')!;
const key = (target: Element, name: string, options: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...options });
    target.dispatchEvent(event);

    return event;
};
/** Clicks, and says whether the dialog stopped the browser's own action. The browser never follows a link here. */
const click = (target: Element, options: MouseEventInit = {}) => {
    let defaultPrevented = false;
    const stop = (event: Event) => {
        defaultPrevented = event.defaultPrevented;
        event.preventDefault();
    };
    document.addEventListener('click', stop, { once: true });
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...options }));

    return { defaultPrevented };
};

describe('XSettingsDialog', () => {
    it('names the dialog, marks the current section and draws it from its slot', async () => {
        show();
        await flushPromises();

        const title = document.getElementById(dialog().getAttribute('aria-labelledby')!);
        expect(title?.textContent).toBe('Settings');
        expect(document.querySelector('nav')?.getAttribute('aria-label')).toBe('Settings');
        expect(item('Profile').getAttribute('aria-current')).toBe('page');
        expect(item('Security').hasAttribute('aria-current')).toBe(false);
        expect(item('Members').textContent).toContain('8');

        const region = dialog().querySelector('[role="region"]')!;
        expect(document.getElementById(region.getAttribute('aria-labelledby')!)?.textContent).toBe('Profile');
        expect(dialog().textContent).toContain('How you appear to your team.');
        expect(region.textContent).toContain('Profile form');
        expect(dialog().querySelector('[data-footer]')?.textContent).toBe('Footer for profile');
    });

    it('changes section on a plain click, and leaves ⌘-clicks on links to the browser', async () => {
        const { section } = show();
        await flushPromises();

        expect(item('Security').tagName).toBe('A');
        expect(item('Members').tagName).toBe('BUTTON');

        expect(click(item('Security'), { metaKey: true }).defaultPrevented).toBe(false);
        expect(section.value).toBe('profile');

        expect(click(item('Security')).defaultPrevented).toBe(true);
        await flushPromises();
        expect(section.value).toBe('security');
        expect(item('Security').getAttribute('aria-current')).toBe('page');
        expect(dialog().querySelector('[role="region"]')?.textContent).toContain('Default for Security');
        expect(dialog().querySelector('[data-footer]')?.textContent).toBe('Footer for security');
    });

    it('shows the first section when none is given', async () => {
        show({}, '');
        await flushPromises();

        expect(item('Profile').getAttribute('aria-current')).toBe('page');
        expect(dialog().querySelector('[role="region"]')?.textContent).toContain('Profile form');
        // Phones start on the menu.
        expect(dialog().hasAttribute('data-menu')).toBe(true);
    });

    it('has a highlight that glides to the current section, and no box of its own on the row', async () => {
        show();
        await flushPromises();

        const menu = dialog().querySelector('nav')!;
        const highlight = menu.querySelector('span[aria-hidden="true"]');

        expect(highlight).not.toBeNull();
        expect(highlight!.className).toContain('ring-border');
        expect(item('Profile').className).toContain('[[data-highlight]_&]:aria-[current=page]:bg-transparent');
    });

    it('finds sections by label and keyword, opens the first with Enter, and empties the search with Escape', async () => {
        const { open, section } = show();
        await flushPromises();

        search().value = 'pass';
        search().dispatchEvent(new Event('input'));
        await nextTick();
        expect(items().map((row) => row.textContent?.trim())).toEqual(['Security']);

        search().value = 'nothing like this';
        search().dispatchEvent(new Event('input'));
        await nextTick();
        expect(items()).toHaveLength(0);
        expect(dialog().querySelector('[role="status"]')?.textContent).toContain('No settings match');

        search().value = 'mem';
        search().dispatchEvent(new Event('input'));
        await nextTick();
        key(search(), 'Enter');
        await flushPromises();
        expect(section.value).toBe('members');

        key(search(), 'Escape');
        await nextTick();
        expect(search().value).toBe('');
        expect(items()).toHaveLength(3);
        expect(open.value).toBe(true);
    });

    it('moves through the menu with the arrow keys, Home and End', async () => {
        show();
        await flushPromises();

        item('Profile').focus();
        key(item('Profile'), 'ArrowDown');
        expect(document.activeElement).toBe(item('Security'));
        key(item('Security'), 'End');
        expect(document.activeElement).toBe(item('Members'));
        key(item('Members'), 'ArrowDown');
        expect(document.activeElement).toBe(item('Members'));
        key(item('Members'), 'Home');
        expect(document.activeElement).toBe(item('Profile'));

        item('Profile').focus();
        key(search(), 'ArrowDown');
        expect(document.activeElement).toBe(item('Profile'));
    });

    it('stays open and on its section while dirty, and says so', async () => {
        const { open, section, blocked } = show({ dirty: true });
        await flushPromises();

        click(item('Security'));
        await flushPromises();
        expect(section.value).toBe('profile');

        const close = [...dialog().querySelectorAll('button')].filter((button) => button.getAttribute('aria-label') === 'Close settings');
        close.forEach((button) => click(button));
        await flushPromises();
        expect(open.value).toBe(true);

        key(document.activeElement ?? dialog(), 'Escape');
        await flushPromises();
        expect(open.value).toBe(true);
        expect(blocked.value).toBe(2 + close.length);

        // The section already showing is not a change.
        click(item('Profile'));
        expect(blocked.value).toBe(2 + close.length);
    });

    it('closes from its close button and Escape', async () => {
        const first = show();
        await flushPromises();
        const close = [...dialog().querySelectorAll('button')].find((button) => button.getAttribute('aria-label') === 'Close settings')!;
        click(close);
        await flushPromises();
        expect(first.open.value).toBe(false);

        wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
        const second = show();
        await flushPromises();
        key(item('Profile'), 'Escape');
        await flushPromises();
        expect(second.open.value).toBe(false);
    });

    it('goes back to the menu from a section, or when the app empties the section', async () => {
        const { section } = show();
        await flushPromises();
        expect(dialog().hasAttribute('data-menu')).toBe(false);

        click(dialog().querySelector('[data-settings-back]')!);
        await flushPromises();
        expect(dialog().hasAttribute('data-menu')).toBe(true);
        expect(dialog().querySelector('[data-settings-back]')?.getAttribute('aria-label')).toBe('All settings');

        click(item('Security'));
        await flushPromises();
        expect(dialog().hasAttribute('data-menu')).toBe(false);

        section.value = '';
        await flushPromises();
        expect(dialog().hasAttribute('data-menu')).toBe(true);
    });

    it('names each part of a section by its title', async () => {
        show();
        await flushPromises();

        const part = dialog().querySelector('.x-settings-section')!;
        expect(part.getAttribute('role')).toBe('group');
        expect(document.getElementById(part.getAttribute('aria-labelledby')!)?.textContent).toBe('Your name');
        expect(part.textContent).toContain('Change');
    });

    it('passes axe', async () => {
        show();
        await flushPromises();
        const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
        expect(result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
    });
});
