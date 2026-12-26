// @vitest-environment jsdom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSSRApp, defineComponent, h, reactive, withDirectives } from 'vue';
import { renderToString } from 'vue/server-renderer';
import type { Component } from 'vue';
import { foldItems, labelTicks, niceTicks, seriesColors } from './chart/scale';
import XChartPicker from './chart/XChartPicker.vue';
import { xConfig } from './config';
import { useXConfirm, XConfirmHost } from './confirm';
import { useXConfirmPopup, XConfirmPopupHost } from './confirm-popup';
import { XContextMenu } from './context-menu';
import { formatDateTime } from './date-time';
import { XDialog } from './dialog';
import { XDrawer } from './drawer';
import { XDropdownMenuCheckbox, XDropdownMenuItem, XDropdownMenuRadio } from './dropdown-menu';
import { XEmptyState } from './empty-state';
import { defineXConfig } from './lib/define-config';
import { XKpiTile } from './kpi-tile';
import { XLink } from './link';
import { formatMoney } from './money';
import { dayGroup, fromLaravel, shortTimeAgo, timeAgo, useXNotifications, XNotificationAlerts, XNotificationBell, XNotificationList } from './notifications';
import { isBetween } from './notifications/time';
import { pageList } from './pagination';
import { XSeparator } from './separator';
import { activeHref } from './nav-menu/active';
import { XSidebar } from './sidebar';
import { useXTable, XTable, type XTableOptions, type XTableState } from './table';
import { presetRange } from './table/dates';
import { XThemeToggle } from './theme-toggle';
import { useXToast, XToaster } from './toast';
import { vTooltip, type XTooltipValue } from './tooltip';
import { XWizard } from './wizard';

const button = (label: string) => [...document.querySelectorAll('button')].find((element) => (element.getAttribute('aria-label') ?? element.textContent)!.trim() === label)!;

let mounted: VueWrapper[] = [];

/** Mounts on the page, so panels that open elsewhere can be found. */
function show(...args: Parameters<typeof mount>): VueWrapper {
    const wrapper = mount(args[0], { ...args[1], attachTo: document.body }) as VueWrapper;
    mounted.push(wrapper);

    return wrapper;
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    globalThis.reportError = vi.fn();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
});

afterEach(async () => {
    mounted.forEach((wrapper) => wrapper.unmount());
    mounted = [];
    await flushPromises();
    document.body.replaceChildren();
});

describe('XEmptyState', () => {
    const avatars = Array.from({ length: 12 }, (_, index) => ({ name: `Person ${index}` }));

    it.each([{}, { illustration: 'cloud' }, { file: 'pdf' }, { avatars }, { avatars, avatarLayout: 'row' }, { avatars, avatarLayout: 'grid' }, { pattern: 'grid-check' }] as const)('reads only the text with %o', (props) => {
        const wrapper = mount(XEmptyState, { props: { title: 'No customers', ...props } });

        wrapper.findAll('[aria-hidden="true"]').forEach((element) => element.element.remove());
        expect(wrapper.text()).toBe('No customers');
    });

    it('takes a heading, a link and its own picture', () => {
        const wrapper = mount(XEmptyState, { props: { title: 'No customers', titleAs: 'h2' }, slots: { description: '<a href="/help">Help</a>', media: '<img alt="A shop" />' } });

        expect(wrapper.get('h2').text()).toBe('No customers');
        expect(wrapper.find('p a').exists()).toBe(true);
        expect(wrapper.get('img').element.closest('[aria-hidden]')).toBeNull();
    });
});

describe('XSeparator', () => {
    it('has text in the line, across or upright', () => {
        expect(mount(XSeparator, { props: { label: 'or', orientation: 'vertical' } }).text()).toBe('or');
        expect(mount(XSeparator, { props: { label: 'or' }, slots: { default: 'Today' } }).text()).toBe('Today');
    });
});

describe('XLink', () => {
    const Router = defineComponent({ props: { to: String }, setup: (props) => () => h('a', { href: props.to, 'data-router': '' }) });

    beforeEach(() => void Object.assign(xConfig.app, { linkComponent: Router }));
    afterEach(() => void Object.assign(xConfig.app, { linkComponent: 'a' }));

    const usesRouter = (href: string, external = false) => mount(XLink, { props: { href, external } }).attributes('data-router') !== undefined;

    it('sends pages of this app through the router, and nothing else', () => {
        expect(['/customers', '?page=2', window.location.origin, `${window.location.origin}/customers`].map((href) => usesRouter(href))).toEqual([true, true, true, true]);
        expect(['https://example.com', `${window.location.origin}.example.com/`, '//example.com', 'mailto:a@example.com', '#files'].map((href) => usesRouter(href))).toEqual([false, false, false, false, false]);
        expect(usesRouter('/invoice.pdf', true)).toBe(false);
    });

    it('opens external links safely, and says so', () => {
        const link = mount(XLink, { props: { href: '/invoice.pdf', external: true }, slots: { default: 'Invoice' } });

        expect(link.attributes()).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' });
        expect(link.text()).toBe('Invoice (opens in a new tab)');
    });
});

describe('toasts', () => {
    const toast = useXToast();
    const shown = () => document.querySelector('.x-toaster')!.textContent!.trim();

    beforeEach(() => toast.clear());

    it('shows the newest three', async () => {
        show(XToaster);
        ['One', 'Two', 'Three', 'Four'].forEach((title) => toast.info(title));
        await flushPromises();

        expect(shown()).not.toContain('One');
        expect(shown()).toContain('Four');
    });

    it('turns a progress toast into the result, even after it was closed', async () => {
        show(XToaster);
        const id = toast.progress('Uploading');
        toast.setProgress(id, 40);
        await flushPromises();
        expect(shown()).toContain('40%');

        toast.dismiss(id);
        toast.complete(id, 'Uploaded');
        await flushPromises();
        expect(shown()).toContain('Uploaded');
        // The closed one fades out first.
        await vi.waitFor(() => expect(shown()).not.toContain('%'));
    });

    it('stacks the cards, with the newest in front, and opens them on hover', async () => {
        show(XToaster);
        ['One', 'Two', 'Three'].forEach((title) => toast.info(title));
        await flushPromises();
        const cards = () => [...document.querySelectorAll<HTMLElement>('[data-sonner-toast]')].map((item) => [item.textContent, item.dataset.front, item.dataset.expanded]);

        expect(cards()).toEqual([['Three', 'true', 'false'], ['Two', 'false', 'false'], ['One', 'false', 'false']]);
        document.querySelector('.x-toaster')!.dispatchEvent(new MouseEvent('mouseenter'));
        await flushPromises();
        expect(cards().map(([, , expanded]) => expanded)).toEqual(['true', 'true', 'true']);
    });

    it('keeps its toasts when the layout changes', async () => {
        const first = show(XToaster);
        toast.success('Signed in');
        await flushPromises();
        first.unmount();
        show(XToaster);
        await flushPromises();

        expect(shown()).toBe('Signed in');
    });

    it('counts down the seconds Undo stays, and runs it once', async () => {
        show(XToaster);
        const undo = vi.fn();
        toast.success('Brand refresh was deleted', { action: { label: 'Undo', onClick: undo }, countdown: true });
        await flushPromises();

        // A toast with a button stays twice as long: 8 seconds.
        expect(shown()).toBe('Brand refresh was deletedUndo8s');

        document.querySelector<HTMLButtonElement>('.x-toast button')!.click();
        await flushPromises();
        expect(undo).toHaveBeenCalledTimes(1);
    });

    it('shows backend messages and ignores anything else', async () => {
        show(XToaster);
        [null, undefined, 'text', {}, { type: 'success', message: 'Customer saved' }].forEach((payload) => toast.flash(payload));
        await flushPromises();

        expect(shown()).toBe('Customer saved');
    });
});

describe('confirm', () => {
    const ask = useXConfirm().require;

    it('answers false when cancelled, and when another question replaces it', async () => {
        show(XConfirmHost);
        const first = ask({ title: 'First?' });
        const second = ask({ title: 'Second?' });
        await flushPromises();
        button('Cancel').click();

        expect(await Promise.all([first, second])).toEqual([false, false]);
    });

    it('waits for the typed name', async () => {
        show(XConfirmHost);
        const answer = ask({ title: 'Delete?', confirmPhrase: 'Acme' });
        await flushPromises();
        expect(button('Confirm').disabled).toBe(true);

        const input = document.querySelector('input')!;
        input.value = 'Acme';
        input.dispatchEvent(new Event('input'));
        await flushPromises();
        button('Confirm').click();

        expect(await answer).toBe(true);
    });

    it('stays open when the action fails, so it can be tried again', async () => {
        show(XConfirmHost);
        const onConfirm = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(undefined);
        const answer = ask({ title: 'Send?', onConfirm });
        await flushPromises();
        button('Confirm').click();
        await flushPromises();
        expect(document.querySelector('[role=alertdialog]')).not.toBeNull();
        expect(reportError).toHaveBeenCalled();

        button('Confirm').click();
        expect(await answer).toBe(true);
    });

    it('asks once when two layouts have a host', async () => {
        show(XConfirmHost);
        show(XConfirmHost);
        const answer = ask({ title: 'Delete?' });
        await flushPromises();
        expect(document.querySelectorAll('[role=alertdialog]')).toHaveLength(1);

        button('Cancel').click();
        expect(await answer).toBe(false);
    });

    it.each([['cancel', 'Cancel'], ['confirm', 'Confirm']] as const)('starts on the %s button', async (defaultFocus, label) => {
        show(XConfirmHost);
        void ask({ title: 'Leave?', defaultFocus });
        await vi.waitFor(() => expect(document.activeElement).toBe(button(label)));
        button('Cancel').click();
    });

    it('closes only with its buttons when persistent', async () => {
        show(XConfirmHost);
        const answer = ask({ title: 'Accept?', persistent: true });
        await flushPromises();
        expect(button('Close')).toBeUndefined();

        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        await flushPromises();
        button('Confirm').click();
        expect(await answer).toBe(true);
    });
});

describe('confirm popup', () => {
    const ask = useXConfirmPopup().require;

    /** Clicks a real button, so `currentTarget` is gone by the time the popup opens. */
    function open(options: Partial<Parameters<typeof ask>[0]> = {}) {
        show(XConfirmPopupHost);
        let answer!: Promise<boolean>;
        const page = show({ render: () => h('button', { onClick: (event: Event) => (answer = ask({ target: event, title: 'Remove?', ...options })) }, 'Remove') });
        (page.element as HTMLElement).focus();
        (page.element as HTMLElement).click();

        return { answer, opener: page.element };
    }

    it('names itself, answers, and gives the focus back', async () => {
        const { answer, opener } = open({ description: 'From this order.' });
        await vi.waitFor(() => expect(document.activeElement).toBe(button('Cancel')));
        const popup = document.querySelector('[role=alertdialog]')!;
        expect(document.getElementById(popup.getAttribute('aria-labelledby')!)!.textContent).toBe('Remove?');
        expect(document.getElementById(popup.getAttribute('aria-describedby')!)!.textContent).toBe('From this order.');

        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(await answer).toBe(false);
        await vi.waitFor(() => expect(document.activeElement).toBe(opener));
    });

    it('stays open while it works', async () => {
        let finish!: () => void;
        const { answer } = open({ onConfirm: () => new Promise<void>((resolve) => (finish = resolve)) });
        await flushPromises();
        button('Confirm').click();
        await flushPromises();
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        await flushPromises();
        expect(button('Confirm').getAttribute('aria-busy')).toBe('true');

        finish();
        expect(await answer).toBe(true);
    });
});

describe('XContextMenu', () => {
    const rightClick = (element: Element) => {
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 });
        element.dispatchEvent(event);

        return flushPromises().then(() => event.defaultPrevented);
    };

    it('opens on right click with the items of the dropdown menu', async () => {
        const onSelect = vi.fn();
        const page = show(XContextMenu, {
            slots: { trigger: () => h('div', { id: 'area' }, 'Area'), default: () => [h(XDropdownMenuItem, { onSelect }, () => 'Edit'), h(XDropdownMenuCheckbox, { modelValue: true }, () => 'Pin')] },
        });

        expect(await rightClick(page.get('#area').element)).toBe(true);
        expect(document.querySelector('[role=menuitemcheckbox]')!.getAttribute('aria-checked')).toBe('true');
        document.querySelector<HTMLElement>('[role=menuitem]')!.click();
        expect(onSelect).toHaveBeenCalledOnce();
    });

    it('shows a description, a picture and keys on radio options', async () => {
        const options = [
            { value: 'halcyon', label: 'Halcyon Studio', description: 'Owner · 8 members', avatar: { name: 'Halcyon Studio' }, shortcut: '⌃1' },
            { value: 'kofi', label: "Kofi's lab" },
        ];
        const page = show(XContextMenu, { slots: { trigger: () => h('div', { id: 'area' }), default: () => h(XDropdownMenuRadio, { options, modelValue: 'halcyon', label: 'Your teams' }) } });

        await rightClick(page.get('#area').element);
        const [first, second] = [...document.querySelectorAll('[role=menuitemradio]')];

        expect(first!.getAttribute('aria-checked')).toBe('true');
        expect(first!.textContent).toContain('Owner · 8 members');
        expect(first!.textContent).toContain('⌃1');
        expect(first!.querySelector('.x-avatar')?.textContent).toContain('HS');
        expect(second!.querySelector('.x-avatar')).toBeNull();
        expect(document.querySelector('[role=group]')!.getAttribute('aria-label')).toBe('Your teams');
    });

    it('leaves the menu of the browser when disabled', async () => {
        const page = show(XContextMenu, { props: { disabled: true }, slots: { trigger: () => h('div', { id: 'area' }), default: () => h(XDropdownMenuItem) } });

        expect(await rightClick(page.get('#area').element)).toBe(false);
    });
});

describe('XTable', () => {
    type Customer = { id: number; name: string; status: { value: string; label: string }; joined: string | null; spent: { minor: number; formatted: string } };

    const customer = (id: number, name: string, status: string, joined: string | null, minor: number): Customer => ({ id, name, status: { value: status, label: status.toUpperCase() }, joined, spent: { minor, formatted: `$${minor / 100}` } });
    const rows = [customer(1, 'Zara', 'active', '2026-12-01', 900), customer(2, 'Ada', 'paused', null, 10000), customer(3, 'Musa', 'active', '2026-01-15', 2000)];

    function table(options: Partial<XTableOptions<Customer>> = {}, props: Record<string, unknown> = {}) {
        let state!: XTableState<Customer>;
        const wrapper = show(
            defineComponent(() => {
                state = useXTable<Customer>({
                    id: 'test',
                    columns: ['name', 'status', 'joined', 'spent'].map((key) => ({ key, label: key, sortable: true })),
                    filters: [
                        { key: 'status', label: 'Status', type: 'checkbox', options: [{ value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }] },
                        { key: 'joined', label: 'Joined', type: 'date' },
                    ],
                    ...options,
                });

                return () => h(XTable as Component, { table: state, rows, itemLabel: 'customers', ...props });
            }),
        );
        const names = () => rows.map((row) => row.name).filter((name) => wrapper.text().includes(name)).sort((a, b) => wrapper.text().indexOf(a) - wrapper.text().indexOf(b));

        return { wrapper, state, names };
    }

    beforeEach(() => localStorage.clear());

    it('sorts money by amount and keeps empty cells last both ways', async () => {
        const { state, names } = table();
        state.toggleSort('spent');
        await flushPromises();
        expect(names()).toEqual(['Zara', 'Musa', 'Ada']);

        state.toggleSort('joined');
        await flushPromises();
        expect(names()).toEqual(['Musa', 'Zara', 'Ada']);
        state.toggleSort('joined');
        await flushPromises();
        expect(names()).toEqual(['Zara', 'Musa', 'Ada']);
    });

    it('searches what is shown, filters by value, and offers a way back', async () => {
        const { state, names, wrapper } = table();
        state.setSearch('$100');
        await flushPromises();
        expect(names()).toEqual(['Ada']);

        state.setFilters({ status: ['active'] });
        await flushPromises();
        expect(wrapper.text()).toContain('No matches');

        button('Clear search and filters').click();
        await flushPromises();
        expect(names()).toHaveLength(3);
    });

    it('removes one filter value at a time', async () => {
        const { state } = table();
        state.setFilters({ status: ['active', 'paused'] });
        expect(state.active.map((filter) => filter.label)).toEqual(['Status: Active', 'Status: Paused']);
        expect(state.active[0]!.without).toEqual(['paused']);
    });

    it('steps back when the last page empties', async () => {
        const { state, names } = table({ pagination: { perPage: 2 } });
        state.setPage(2);
        await flushPromises();
        expect(names()).toEqual(['Musa']);

        state.page = 5;
        state.setSearch('a');
        await flushPromises();
        expect(state.page).toBe(1);
    });

    it('asks the server, and reads its state back from the address', async () => {
        const onQuery = vi.fn();
        const query = { search: 'a', status: ['active', 'nonsense'], joined_preset: 'custom', joined_from: '2026-01-01', joined_to: '2026-02-01', page: '3' };
        const { state, names, wrapper } = table({ onQuery, query }, { meta: { current_page: 3, last_page: 4, per_page: 10, total: 34 } });

        expect(state.query()).toEqual({ search: 'a', status: ['active'], joined_preset: 'custom', joined_from: '2026-01-01', joined_to: '2026-02-01', page: 3 });
        expect(names()).toEqual(['Zara', 'Ada', 'Musa']);
        expect(wrapper.text()).toContain('34');

        state.toggleSort('name');
        expect(onQuery.mock.lastCall![0]).toMatchObject({ sort: 'name', direction: 'asc' });
        expect(onQuery.mock.lastCall![0]).not.toHaveProperty('page');

        onQuery.mock.lastCall![1].onStart();
        expect(state.loading).toBe(true);
        onQuery.mock.lastCall![1].onFinish();
        expect(state.loading).toBe(false);
    });

    it('loads an old "last 7 days" link again with the dates of today', () => {
        const onQuery = vi.fn();
        table({ onQuery, query: { joined_preset: 'last-7-days', joined_from: '2020-01-01', joined_to: '2020-01-07', page: '2' } });

        expect(onQuery).toHaveBeenCalledOnce();
        expect(onQuery.mock.lastCall![0]).toEqual({ joined_preset: 'last-7-days', joined_from: presetRange('last-7-days').start, joined_to: presetRange('last-7-days').end });
    });

    it('leaves a server page that no longer exists', () => {
        const onQuery = vi.fn();
        table({ onQuery, query: { page: '4' } }, { rows: [], meta: { current_page: 4, last_page: 3, per_page: 10, total: 30 } });

        expect(onQuery.mock.lastCall![0]).toEqual({ page: 3 });
    });

    it('keeps showing the loaded page when the next one fails', async () => {
        const { wrapper } = table({ onQuery: vi.fn() }, { meta: { current_page: 1, last_page: 4, per_page: 10, total: 34 } });
        button('Next page').click();
        await flushPromises();

        expect(wrapper.text()).toContain('Showing 1–10 of 34');
    });

    it('switches between two directions on the column it starts with', () => {
        const { state } = table({ sort: { key: 'joined', direction: 'desc' } });
        state.toggleSort('joined');
        expect(state.sort).toEqual({ key: 'joined', direction: 'asc' });
        state.toggleSort('joined');
        expect(state.sort).toEqual({ key: 'joined', direction: 'desc' });

        ['name', 'name', 'name'].forEach(state.toggleSort);
        expect(state.sort).toEqual({ key: 'joined', direction: 'desc' });
    });

    it('selects the whole page, and remembers hidden columns', async () => {
        const { state, wrapper } = table({ selectable: true, pagination: { perPage: 2 } });
        await wrapper.get('[aria-label="Select all on this page"]').trigger('click');
        expect(state.selectedIds).toEqual([1, 2]);

        state.toggleColumn('spent');
        const again = table();
        await flushPromises();
        expect(again.state.visibleColumns.map((column) => column.key)).toEqual(['name', 'status', 'joined']);
    });

    it('shows bulk actions in the selection bar when asked', async () => {
        const { state, wrapper } = table({ selectable: true }, { selectionBar: true });
        expect(wrapper.find('[role="toolbar"]').exists()).toBe(false);

        await wrapper.get('[aria-label="Select all on this page"]').trigger('click');
        expect(state.selectedIds).toEqual([1, 2, 3]);
        expect(wrapper.get('[role="toolbar"]').attributes('aria-label')).toBe('Selected customers');
        expect(wrapper.text()).not.toContain('Clear');

        await wrapper.get('[aria-label="Clear the selection"]').trigger('click');
        expect(state.selectedIds).toEqual([]);
    });

    it('works out date ranges', () => {
        const now = new Date(2026, 2, 1);

        expect(presetRange('last-7-days', now)).toMatchObject({ start: '2026-02-23', end: '2026-03-01' });
        expect(presetRange('this-week', now)).toMatchObject({ start: '2026-02-23', end: '2026-03-01' });
        expect(presetRange('last-month', now)).toMatchObject({ start: '2026-02-01', end: '2026-02-28' });
    });
});

describe('XWizard', () => {
    it('stays on a step until it passes, then submits at the end', async () => {
        const beforeNext = vi.fn().mockResolvedValueOnce(false);
        const wrapper = show(XWizard, { props: { steps: [{ value: 'a', title: 'Company' }, { value: 'b', title: 'Team' }], beforeNext } });
        const next = async () => {
            await wrapper.get('form').trigger('submit');
            await flushPromises();
        };

        await next();
        expect(wrapper.get('h2').text()).toBe('Company');
        await next();
        expect(document.activeElement!.textContent).toBe('Team');
        expect(wrapper.emitted('submit')).toBeUndefined();
        await next();
        expect(wrapper.emitted('submit')).toHaveLength(1);
    });
});

describe('XThemeToggle', () => {
    it('applies the choice and saves it for the server', async () => {
        show(XThemeToggle);
        button('Dark mode').click();
        await flushPromises();

        expect(document.documentElement.classList.contains('dark')).toBe(true);
        expect(button('Dark mode').getAttribute('aria-pressed')).toBe('true');
        expect(document.cookie).toContain('appearance=dark');
        button('Light mode').click();
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
});

describe('formatting', () => {
    it('follows each currency', () => {
        expect([formatMoney(125000, 'USD'), formatMoney(125000, 'NGN'), formatMoney(-500, 'GBP'), formatMoney(1250, 'JPY'), formatMoney(125000000, 'NGN', true), formatMoney(60000, 'USD', true)]).toEqual(['$1,250.00', '₦1,250.00', '-£5.00', '¥1,250', '₦1.3M', '$600']);
    });

    it('keeps the day, whatever the timezone', () => {
        expect(formatDateTime('2026-12-06')?.formatted).toBe('6 Dec, 2026');
        expect(formatDateTime('2026-12-06 00:05')?.formatted).toBe('6 Dec, 2026 at 12:05 AM');
        expect(formatDateTime('soon')).toBeNull();
    });

    it('keeps page buttons in place', () => {
        expect(pageList(1, 3)).toEqual([1, 2, 3]);
        expect([1, 4, 5, 17, 20].map((page) => pageList(page, 20).length)).toEqual([7, 7, 7, 7, 7]);
        expect(pageList(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    });
});

describe('XSidebar', () => {
    it('highlights the closest link', () => {
        const groups = [{ items: [{ label: 'Home', href: '/' }, { label: 'Settings', href: 'https://app.test/settings', children: [{ label: 'Team', href: '/settings/team' }] }] }];

        expect(['/', '/settings/billing?tab=1', '/settings/team/4', '/settings-old'].map((page) => activeHref(groups, page))).toEqual(['/', 'https://app.test/settings', '/settings/team', undefined]);
    });

    it('puts tabs along the bottom of phones, marks the current one, and opens the menu from one', async () => {
        const tabs = [
            { label: 'Overview', href: '/overview' },
            { label: 'Projects', href: '/projects' },
            { label: 'New project', primary: true },
            { label: 'You', avatar: { name: 'Amara Okafor' }, menu: true },
        ];
        const wrapper = show(XSidebar, { props: { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/projects/HAL-142', tabs } });
        const bar = wrapper.get('.x-sidebar-tabs');

        expect(bar.findAll('a, button').map((tab) => tab.attributes('aria-label') ?? tab.text())).toEqual(['Overview', 'Projects', 'New project', 'AOYou']);
        expect(bar.find('[aria-current=page]').text()).toBe('Projects');

        await bar.get('button[aria-label="New project"]').trigger('click');
        expect(wrapper.emitted('tab')).toEqual([[tabs[2]]]);

        await bar.findAll('button').at(-1)!.trigger('click');
        await flushPromises();
        expect(document.querySelector('[role=dialog]')).not.toBeNull();
    });

    it('puts the switcher under the logo, tells it when the menu is collapsed, and repeats it in the phone menu', async () => {
        const switcher = ({ collapsed }: { collapsed: boolean }) => h('button', { class: 'team' }, collapsed ? 'HS' : 'Halcyon Studio');
        const props = { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/overview' };
        const wrapper = show(XSidebar, { props, slots: { logo: () => 'Logo', switcher } });
        const aside = wrapper.get('aside');

        expect(aside.findAll('.team').map((team) => team.text())).toEqual(['Halcyon Studio']);
        expect(aside.html().indexOf('Logo')).toBeLessThan(aside.html().indexOf('Halcyon Studio'));
        expect(aside.html().indexOf('Halcyon Studio')).toBeLessThan(aside.html().indexOf('Overview'));

        await wrapper.setProps({ open: false });
        expect(aside.get('.team').text()).toBe('HS');

        await wrapper.get('button[aria-label="Open menu"]').trigger('click');
        await flushPromises();
        expect([...document.querySelectorAll('[role=dialog] .team')].map((team) => team.textContent)).toEqual(['Halcyon Studio']);
    });

    it('saves the width it was switched to, with the v-model on or off', async () => {
        const props = { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/overview' };
        const saved = () => document.cookie.match(/sidebar_state=(\w+)/)?.[1];
        const wrapper = show(XSidebar, { props: { ...props, open: true, 'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }) } });

        await wrapper.get('button[aria-label="Collapse sidebar"]').trigger('click');
        expect(saved()).toBe('false');

        await wrapper.get('button[aria-label="Expand sidebar"]').trigger('click');
        expect(saved()).toBe('true');
    });

    it('puts the top bar over the sidebar too, and only when there is one', () => {
        const props = { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/overview' };
        const top = () => h('div', { role: 'status' }, 'You are signed in as Kofi.');
        const wrapper = show(XSidebar, { props, slots: { top } });
        const html = wrapper.html();

        expect(html.indexOf('You are signed in as Kofi.')).toBeLessThan(html.indexOf('<aside'));
        expect(wrapper.get('.x-sidebar-top').classes()).toContain('sticky');
        expect(show(XSidebar, { props }).find('.x-sidebar-top').exists()).toBe(false);
    });

    it('floats, with its button beside the logo and tabs that show icons only', () => {
        const tabs = [{ label: 'Overview', href: '/overview' }, { label: 'You', avatar: { name: 'Amara Okafor' }, menu: true }];
        const props = { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/overview', variant: 'floating' as const };
        const wrapper = show(XSidebar, { props: { ...props, tabs }, slots: { header: () => 'Good afternoon' } });

        expect(wrapper.get('aside').find('button[aria-label="Collapse sidebar"]').exists()).toBe(true);
        expect(wrapper.get('header').find('button').exists()).toBe(false);
        expect(wrapper.get('.x-sidebar-tabs a .sr-only').text()).toBe('Overview');
        // Without a tab that opens the menu, phones get the menu button.
        expect(show(XSidebar, { props }).get('header').find('button[aria-label="Open menu"]').exists()).toBe(true);
    });

    it('puts the banner above the header, and leaves no space without one', () => {
        const props = { groups: [{ items: [{ label: 'Overview', href: '/overview' }] }], current: '/overview' };
        const banner = () => h('div', { role: 'alert' }, 'The payment did not go through.');
        const html = show(XSidebar, { props, slots: { banner, header: () => 'Breadcrumb' } }).html();

        expect(html.indexOf('The payment did not go through.')).toBeLessThan(html.indexOf('Breadcrumb'));
        expect(show(XSidebar, { props }).find('.x-sidebar-banner').exists()).toBe(false);
    });
});

describe('charts', () => {
    it('use round steps that include zero', () => {
        expect(niceTicks([3100, 7300])).toEqual([0, 2000, 4000, 6000, 8000]);
        expect(niceTicks([-40, 90])).toEqual([-50, 0, 50, 100]);
        expect(niceTicks([0.1, 0.3])).toEqual([0, 0.1, 0.2, 0.3]);
        expect(niceTicks([9, 4])).toEqual([0, 5, 10]);
        expect(niceTicks([2])).toEqual([0, 1, 2]);
        expect(niceTicks([]).length).toBeGreaterThan(1);
    });

    it('always label the newest point', () => {
        expect(labelTicks(12, 360)).toEqual([2, 5, 8, 11]);
        expect(labelTicks(3, 0)).toEqual([2]);
    });

    it('never repeat a colour, and add up what does not fit', () => {
        expect(seriesColors([{}])).toEqual(['var(--chart)']);
        expect(seriesColors(Array.from({ length: 9 }, () => ({}))).at(-1)).toBe('var(--muted-foreground)');
        expect(foldItems([5, 4, 3, 2].map((value) => ({ label: String(value), value })), 3).at(-1)).toMatchObject({ label: 'Other', value: 5 });
    });
});

describe('v-tooltip', () => {
    const bubble = () => document.querySelector('.x-tooltip[data-state$=open] [role=tooltip]')?.textContent?.trim();
    const point = (element: Element, type: string, pointerType = 'mouse') => element.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { pointerType, clientX: 0, clientY: 0 }));
    const Page = defineComponent({
        props: { value: { type: null as unknown as () => XTooltipValue }, gone: Boolean },
        setup: (props) => () => [
            props.gone ? null : withDirectives(h('button', { id: 'one', 'aria-describedby': 'note' }), [[vTooltip, props.value]]),
            withDirectives(h('button', { id: 'two' }), [[vTooltip, 'Print', '', { bottom: true }]]),
            h('p', { id: 'note' }, 'A note'),
        ],
    });

    it('moves one bubble between elements, and keeps the description they already had', async () => {
        show(Page, { props: { value: 'Copy link' } });
        const [one, two] = [document.querySelector('#one')!, document.querySelector('#two')!];

        point(one, 'pointermove');
        await vi.waitFor(() => expect(bubble()).toContain('Copy link'));
        expect(one.getAttribute('aria-describedby')).toMatch(/^note \S+$/);
        expect(document.getElementById(one.getAttribute('aria-describedby')!.split(' ')[1]!)?.getAttribute('role')).toBe('tooltip');

        point(one, 'pointerleave');
        point(two, 'pointermove');
        await vi.waitFor(() => expect(bubble()).toContain('Print'));
        expect(document.querySelectorAll('.x-tooltip')).toHaveLength(1);
        expect(one.getAttribute('aria-describedby')).toBe('note');

        point(two, 'click');
        await vi.waitFor(() => expect(bubble()).toBeUndefined());
        expect(two.hasAttribute('aria-describedby')).toBe(false);
    });

    it('follows its value, and goes away with the element', async () => {
        const page = show(Page, { props: { value: { text: 'Save' } } });
        const one = document.querySelector('#one')!;

        point(one, 'pointermove');
        await vi.waitFor(() => expect(bubble()).toContain('Save'));
        await page.setProps({ value: 'Saved' });
        await vi.waitFor(() => expect(bubble()).toContain('Saved'));
        await page.setProps({ value: null });
        await vi.waitFor(() => expect(bubble()).toBeUndefined());

        await page.setProps({ value: 'Save again' });
        point(one, 'pointerleave');
        point(one, 'pointermove');
        await vi.waitFor(() => expect(bubble()).toContain('Save again'));
        await page.setProps({ gone: true });
        await vi.waitFor(() => expect(document.querySelector('.x-tooltip')).toBeNull());
    });

    it('opens in front of a dialog, and Escape closes only the tooltip', async () => {
        const dialog = () => document.querySelector('[role=dialog]');
        show(XDialog, { props: { open: true, title: 'Edit' }, slots: { default: () => withDirectives(h('button', { id: 'in-dialog' }), [[vTooltip, 'Print']]) } });
        await vi.waitFor(() => expect(dialog()).not.toBeNull());

        point(document.querySelector('#in-dialog')!, 'pointermove');
        await vi.waitFor(() => expect(bubble()).toContain('Print'));
        expect(dialog()!.compareDocumentPosition(document.querySelector('.x-tooltip')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await vi.waitFor(() => expect(bubble()).toBeUndefined());
        expect(dialog()?.getAttribute('data-state')).toBe('open');
    });

    it('stays closed on touch', async () => {
        show(Page, { props: { value: 'Copy link' } });
        point(document.querySelector('#one')!, 'pointermove', 'touch');
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(document.querySelector('.x-tooltip')).toBeNull();
    });
});

describe('XDrawer', () => {
    const panel = (title: string) => [...document.querySelectorAll<HTMLElement>('.x-drawer')].find((element) => element.textContent!.includes(title));
    const backdrops = () => [...document.querySelectorAll('.fixed.inset-0')].map((element) => element.classList.contains('bg-transparent'));

    it('stacks drawers on the same side, and unfolds them one at a time', async () => {
        const open = reactive({ First: true, Second: false, Third: false });
        const drawer = (title: keyof typeof open, side: 'left' | 'right' = 'right') => h(XDrawer, { title, side, open: open[title], 'onUpdate:open': (value: boolean) => (open[title] = value) });
        show(defineComponent(() => () => [drawer('First'), drawer('Second'), drawer('Third', 'left')]));
        await vi.waitFor(() => expect(panel('First')).toBeDefined());
        expect(panel('First')!.style.scale).toBe('');

        open.Second = true;
        await vi.waitFor(() => expect(panel('First')!.style.scale).toBe('0.95'));
        expect(backdrops()).toEqual([false, true]);

        open.Third = true;
        await vi.waitFor(() => expect(backdrops()).toEqual([false, true, false]));
        expect(panel('First')!.style.scale).toBe('0.95');

        for (const [closed, left] of [['Third', 2], ['Second', 1], ['First', 0]] as const) {
            document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await vi.waitFor(() => expect(document.querySelectorAll('.x-drawer')).toHaveLength(left));
            expect(open[closed]).toBe(false);
        }
    });
});

describe('config', () => {
    afterEach(() => {
        vi.doUnmock('@/components/x/config');
        vi.resetModules();
    });

    it('fills in what is left out', () => {
        expect(defineXConfig({ app: { logo: { lightMode: '/logo.svg' } }, region: { country: 'NG' } })).toEqual({
            app: { name: 'Your app', linkComponent: 'a', logo: { lightMode: '/logo.svg', darkMode: '' } },
            region: { country: 'NG', currency: 'USD' },
            backdrop: { blur: true },
            icons: { style: 'line', strokeWidth: 1.5 },
            motion: 'subtle',
            components: {},
        });
    });

    it('sets the default props of a component, and a prop still wins', async () => {
        vi.resetModules();
        vi.doMock('@/components/x/config', () => ({ xConfig: defineXConfig({ components: { button: { shape: 'pill', size: 'lg' } } }) }));
        const { XButton } = await import('./button');

        expect(mount(XButton).classes()).toEqual(expect.arrayContaining(['rounded-pill', 'h-control-lg']));
        expect(mount(XButton, { props: { size: 'sm' } }).classes()).toEqual(expect.arrayContaining(['rounded-pill', 'h-control-sm']));
    });
});

describe('notifications', () => {
    const now = new Date(2026, 11, 9, 10, 0);
    const store = useXNotifications();
    const sample = [
        { id: 1, title: '**Tunde Bello** mentioned you', category: 'mention', createdAt: new Date(2026, 11, 9, 9, 58) },
        { id: 2, title: '**Acme Ltd** paid $1,250.00', createdAt: new Date(2026, 11, 9, 9, 46) },
        { id: 3, title: 'Your export is ready', read: true, createdAt: new Date(2026, 11, 8, 16, 20) },
    ];

    afterEach(() => {
        store.clear();
        vi.useRealTimers();
    });

    it('writes how long ago, by the calendar', () => {
        expect(timeAgo(new Date(2026, 11, 9, 9, 59, 40), now)).toBe('Just now');
        expect(timeAgo(new Date(2026, 11, 9, 9, 58), now)).toBe('2 minutes ago');
        expect(timeAgo(new Date(2026, 11, 9, 9, 0), now)).toBe('1 hour ago');
        expect(timeAgo(new Date(2026, 11, 8, 23, 50), now)).toBe('Yesterday at 11:50 PM');
        expect(timeAgo('2026-12-06T09:15', now)).toBe('6 Dec at 9:15 AM');
        expect(timeAgo('2025-12-06T16:15', now)).toBe('6 Dec 2025 at 4:15 PM');
        expect([dayGroup(new Date(2026, 11, 9, 0, 5), now), dayGroup(new Date(2026, 11, 8, 23, 50), now), dayGroup('2026-12-01', now)]).toEqual(['Today', 'Yesterday', 'Earlier']);
    });

    it('writes the short form for tight rows', () => {
        expect(shortTimeAgo(new Date(2026, 11, 9, 9, 59, 40), now)).toBe('now');
        expect(shortTimeAgo(new Date(2026, 11, 9, 9, 46), now)).toBe('14m');
        expect(shortTimeAgo(new Date(2026, 11, 9, 7, 0), now)).toBe('3h');
        expect(shortTimeAgo(new Date(2026, 11, 8, 23, 0), now)).toBe('Yesterday');
        expect(shortTimeAgo(new Date(2026, 11, 7, 12, 0), now)).toBe('Mon');
        expect(shortTimeAgo('2026-11-20T12:00', now)).toBe('20 Nov');
    });

    it('knows quiet hours across midnight', () => {
        expect(isBetween('22:00', '07:00', new Date(2026, 11, 9, 23, 30))).toBe(true);
        expect(isBetween('22:00', '07:00', new Date(2026, 11, 9, 6, 59))).toBe(true);
        expect(isBetween('22:00', '07:00', new Date(2026, 11, 9, 7, 0))).toBe(false);
        expect(isBetween('09:00', '17:00', new Date(2026, 11, 9, 12, 0))).toBe(true);
    });

    it('reads Laravel rows and broadcasts', () => {
        expect(fromLaravel({ id: 'a1', type: 'App\\Notifications\\Paid', data: { title: 'Paid' }, read_at: '2026-12-09 09:00:00', created_at: '2026-12-09T08:00:00Z' })).toEqual({
            id: 'a1',
            title: 'Paid',
            read: true,
            createdAt: '2026-12-09T08:00:00Z',
        });
        expect(fromLaravel({ id: 'b2', type: 'App\\Notifications\\Paid', title: 'Paid', href: '/invoices/1' })).toMatchObject({ id: 'b2', title: 'Paid', href: '/invoices/1', read: false });
        // A category column beside data, as some apps add.
        expect(fromLaravel({ id: 'c3', data: { title: 'Mentioned' }, category: 'mention', priority: 2 })).toMatchObject({ id: 'c3', title: 'Mentioned', category: 'mention' });
    });

    it('keeps the newest first, and counts what is unread', () => {
        store.set([...sample].reverse());
        expect(store.items.value.map((item) => item.id)).toEqual([1, 2, 3]);
        expect(store.unread.value).toBe(2);

        const added = store.add({ title: 'New' });

        expect(store.items.value[0]).toEqual(added);
        expect(store.alerts.value).toEqual([{ notification: added }]);
        expect(store.unread.value).toBe(3);

        store.add({ title: 'Quiet' }, { alert: false });
        expect(store.alerts.value).toHaveLength(1);

        store.markRead(1);
        expect(store.unread.value).toBe(3);
        store.markAllRead();
        expect(store.unread.value).toBe(0);
    });

    it('saves the chosen settings in the browser', async () => {
        store.settings.sound = 'knock';
        await flushPromises();
        expect(JSON.parse(localStorage.getItem('x-notifications')!).sound).toBe('knock');
        store.settings.sound = 'chime';
    });

    it('filters by tab, marks as read and groups by day', async () => {
        // The list groups by the real date, so the test sets it to the day after the sample.
        vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 10, 10, 0) });
        store.set(sample);
        const list = show(XNotificationList, { props: { categories: [{ value: 'mention', label: 'Mentions' }] } });

        // The times and day headings arrive once the list is in the browser.
        await flushPromises();
        expect(list.findAll('article')).toHaveLength(3);
        expect(list.find('h3').text()).toBe('Yesterday');
        // Vue ignores events that seem older than their listener, so the clock runs again before any clicks.
        vi.useRealTimers();
        expect(list.text()).toContain('Tunde Bello mentioned you, unread');

        await list.findAll('[role=tab]')[2]!.trigger('mousedown');
        await flushPromises();
        expect(list.findAll('article')).toHaveLength(1);

        await list.find('article button').trigger('click');
        expect(list.emitted('select')![0]).toEqual([expect.objectContaining({ id: 1 })]);
        expect(store.unread.value).toBe(1);

        await button('Mark all as read').click();
        await flushPromises();
        expect(list.emitted('readAll')).toHaveLength(1);
        expect(list.text()).not.toContain('Mark all as read');
    });

    it('leaves the times and day headings out on the server, so the page matches in any time zone', async () => {
        store.set(sample);
        const html = await renderToString(createSSRApp({ render: () => h(XNotificationList) }));

        expect(html).toContain('Tunde Bello');
        expect(html).not.toMatch(/ago|Yesterday|<h3/);
        expect(html).toMatch(/<time datetime="2026-12-\d\dT[^"]+"><\/time>/);
    });

    it('has a compact list with a read button on each row, and a sound button', async () => {
        store.set(sample);
        const list = show(XNotificationList, { props: { variant: 'compact' } });

        expect(list.find('[role=tablist]').exists()).toBe(false);
        expect(list.findAll('time')).toHaveLength(3);

        button('Mark as read').click();
        await flushPromises();
        expect(list.emitted('toggleRead')![0]).toEqual([expect.objectContaining({ id: 1 }), true]);
        expect(store.unread.value).toBe(1);

        button('Mark as unread').click();
        await flushPromises();
        expect(store.unread.value).toBe(2);

        button('Turn the sound off').click();
        await flushPromises();
        expect(store.settings.sound).toBe('off');
        button('Turn the sound on').click();
        await flushPromises();
        expect(store.settings.sound).toBe('chime');
    });

    it('has a minimal list of single lines', () => {
        store.set(sample);
        const list = show(XNotificationList, { props: { variant: 'minimal', viewAllHref: '/notifications' } });

        expect(list.text()).toContain('2 new');
        expect(list.findAll('article')).toHaveLength(3);
        expect(list.find('a[href="/notifications"]').text()).toBe('View all');
        expect(document.querySelector('[aria-label="Notification settings"]')).toBeNull();
    });

    it('shows an empty state', () => {
        expect(show(XNotificationList).text()).toContain("You're all caught up");
    });

    it('opens the settings in place, and comes back', async () => {
        show(XNotificationList);
        button('Notification settings').click();
        await flushPromises();
        expect(document.body.textContent).toContain('Desktop alerts');
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Back to notifications');

        button('Back to notifications').click();
        await flushPromises();
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Notification settings');
    });

    it('takes another icon, and a muted one only when given', async () => {
        const Inbox = defineComponent(() => () => h('svg', { 'data-icon': 'inbox' }));
        const Off = defineComponent(() => () => h('svg', { 'data-icon': 'off' }));
        const bell = show(XNotificationBell, { props: { notifications: [], icon: Inbox } });

        expect(bell.find('[data-icon=inbox]').exists()).toBe(true);
        store.settings.sound = 'off';
        await flushPromises();
        expect(bell.find('[data-icon=inbox]').exists()).toBe(true);
        await bell.setProps({ mutedIcon: Off });
        expect(bell.find('[data-icon=off]').exists()).toBe(true);
        store.settings.sound = 'chime';
    });

    it('names the bell with the count, and caps the number', () => {
        const many = Array.from({ length: 120 }, (_, id) => ({ id, title: `Note ${id}` }));
        const bell = show(XNotificationBell, { props: { notifications: many } });

        expect(bell.find('button').attributes('aria-label')).toBe('Notifications, 99+ unread');
        expect(bell.text()).toBe('99+');
        expect(show(XNotificationBell, { props: { notifications: [] } }).find('button').attributes('aria-label')).toBe('Notifications');
    });

    it('shows a new notification as an alert, until it is closed', async () => {
        show(XNotificationAlerts);
        await flushPromises();
        store.add({ title: '**Tunde Bello** mentioned you', actions: [{ label: 'Reply', name: 'reply', primary: true }] });
        await flushPromises();

        const region = document.querySelector('[data-position=top-right]')!;

        expect(region.textContent).toContain('Tunde Bello mentioned you');
        button('Dismiss').click();
        await flushPromises();
        expect(store.alerts.value).toEqual([]);
    });

    it('puts each alert in its own place and look', async () => {
        show(XNotificationAlerts, { props: { position: 'top-left', variant: 'accent' } });
        await flushPromises();
        store.add({ title: 'Here' });
        store.add({ title: 'There' }, { position: 'bottom-center', variant: 'compact' });
        await flushPromises();

        const place = (position: string) => document.querySelector(`[data-position=${position}]`)!;

        expect(place('top-left').textContent).toContain('Here');
        expect(place('top-left').querySelector('.rounded-full')).toBeNull();
        expect(place('bottom-center').textContent).toContain('There');
        expect(place('bottom-center').querySelector('.rounded-full')).not.toBeNull();
        expect(document.querySelectorAll('[aria-live=polite]')).toHaveLength(6);
    });

    it('has no accessibility problems', async () => {
        store.set(sample.map((item) => ({ ...item, actions: [{ label: 'Open', href: '/a' }], file: { name: 'a.xlsx', href: '/a.xlsx' } })));
        show(XNotificationList, { props: { viewAllHref: '/notifications', categories: [{ value: 'mention', label: 'Mentions' }] } });
        show(XNotificationBell);

        const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

        expect(result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
    });
});

describe('XKpiTile', () => {
    it('puts the number above the label when asked, and colours it with a tone', () => {
        const wrapper = mount(XKpiTile, { props: { label: 'Projects done', value: 2, variant: 'inset', valueFirst: true, tone: 'success' } });
        const [label, value] = wrapper.findAll('.x-kpi-tile > div');

        // The label still comes first for screen readers. Only the order on screen changes.
        expect(label!.text()).toBe('Projects done');
        expect(label!.classes()).toContain('order-1');
        expect(value!.classes()).toEqual(expect.arrayContaining(['order-first', 'text-success-ink']));
        expect(wrapper.classes()).toContain('bg-background');
        expect(wrapper.classes()).not.toContain('border-card-border');
        wrapper.unmount();
    });
});

describe('a chart with points to pick', () => {
    const points = ['October 2026', 'November 2026', 'December 2026'].map((title, index) => ({
        title,
        rows: [{ label: 'Revenue', value: `$${index + 1}`, color: 'red' }],
        note: index ? `+${index}%` : '',
        y: 0.5,
    }));
    const picker = () => show(XChartPicker, { props: { points, plot: { left: 40, top: 8, width: 300, height: 200 }, label: 'Revenue by month' } });

    it('starts on the newest and keeps the card of the one picked', async () => {
        const chart = picker();
        const buttons = chart.findAll('button');

        expect(buttons.map((item) => item.attributes('aria-label'))).toEqual(['October 2026: $1', 'November 2026: $2, +1%', 'December 2026: $3, +2%']);
        expect(chart.find('.x-chart-card').text()).toContain('December 2026');

        await buttons[0]!.trigger('click');

        expect(chart.emitted('update:modelValue')).toEqual([[0]]);
        expect(buttons.map((item) => item.attributes('aria-pressed'))).toEqual(['true', 'false', 'false']);
        expect(chart.find('.x-chart-card').text()).toContain('October 2026');
    });

    it('moves with the arrow keys, and is one stop for Tab', async () => {
        const chart = picker();

        await chart.trigger('keydown', { key: 'ArrowLeft' });
        await flushPromises();

        expect(document.activeElement?.getAttribute('aria-label')).toContain('November');
        expect(chart.findAll('button').map((item) => item.attributes('tabindex'))).toEqual(['-1', '0', '-1']);

        await chart.trigger('keydown', { key: 'End' });
        await chart.trigger('keydown', { key: 'ArrowRight' });

        expect(chart.find('.x-chart-card').text()).toContain('December 2026');
    });
});

describe('bars in a KPI tile', () => {
    it('are as tall as their share of the tallest, and an empty one still shows', () => {
        const tile = show(XKpiTile, { props: { label: 'Paying teams', value: '4', bars: [0, 2, 4] } });

        expect(tile.findAll('.x-kpi-bars > span').map((bar) => bar.attributes('style'))).toEqual(['height: 6%;', 'height: 50%;', 'height: 100%;']);
    });
});
