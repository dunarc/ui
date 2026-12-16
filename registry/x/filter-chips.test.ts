// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Component } from 'vue';
import { XFilterChips, type XFilter, type XFilterValues } from './filter-chips';
import { dayRange, operatorText, presetValue, valueText } from './filter-chips/values';
import { useXTable, XTable } from './table';

const wrappers: VueWrapper[] = [];

const filters: XFilter[] = [
    {
        key: 'status',
        label: 'Status',
        type: 'multiselect',
        options: [
            { value: 'planned', label: 'Planned', color: 'var(--info)' },
            { value: 'on-track', label: 'On track', color: 'var(--success)' },
            { value: 'at-risk', label: 'At risk', color: 'var(--warning)' },
            { value: 'done', label: 'Done' },
        ],
    },
    { key: 'owner', label: 'Owner', type: 'select', options: ['Ada Okafor', 'Tunde Bello', 'Chioma Eze'].map((name) => ({ value: name, label: name })) },
    { key: 'updated', label: 'Updated', type: 'date' },
];

function chips(modelValue: XFilterValues = {}, props: Record<string, unknown> = {}) {
    const wrapper: VueWrapper = mount(XFilterChips, {
        props: { filters, modelValue, 'onUpdate:modelValue': (value: XFilterValues) => wrapper.setProps({ modelValue: value }), ...props },
        attachTo: document.body,
    });
    wrappers.push(wrapper);

    return wrapper;
}

const model = (wrapper: VueWrapper) => (wrapper.props() as { modelValue: XFilterValues }).modelValue;
const valueButton = (wrapper: VueWrapper, label: string) => wrapper.get(`[aria-label="${label} filter"] [aria-haspopup]`);
const menu = () => document.body.querySelector<HTMLElement>('.x-filter-menu');
const option = (label: string) => [...document.body.querySelectorAll<HTMLElement>('.x-filter-menu [role="option"]')].find((item) => item.textContent?.includes(label))!;

async function click(element: HTMLElement | undefined | null) {
    element?.click();
    await flushPromises();
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('filter values', () => {
    it('says the joining words and the value the way a chip reads', () => {
        const status = filters[0]!;
        expect(operatorText(status, ['on-track'])).toBe('is');
        expect(operatorText(status, ['on-track', 'at-risk'])).toBe('is any of');
        expect(valueText(status, ['on-track', 'at-risk'])).toBe('On track, At risk');
        expect(valueText(status, ['planned', 'on-track', 'at-risk'])).toBe('Planned, On track +1');
        expect(valueText(filters[1]!, 'Tunde Bello')).toBe('Tunde Bello');

        const date = filters[2]!;
        expect(operatorText(date, presetValue('last-7-days'))).toBe('in');
        expect(valueText(date, presetValue('last-7-days'))).toBe('Last 7 days');
        expect(operatorText(date, { preset: 'custom', start: '2026-12-01', end: '2026-12-15' })).toBe('between');
        expect(valueText(date, { preset: 'custom', start: '2026-12-01', end: '2026-12-15' })).toBe('1 Dec – 15 Dec 2026');
        expect(dayRange('2026-12-28', '2027-01-04')).toBe('28 Dec 2026 – 4 Jan 2027');
        expect(dayRange('2026-12-06', '2026-12-06')).toBe('6 Dec 2026');
    });
});

describe('XFilterChips', () => {
    it('shows a chip for each filter that is on, saying what it holds', () => {
        const wrapper = chips({ owner: 'Ada Okafor', status: ['on-track', 'at-risk'] });
        const groups = wrapper.findAll('.x-filter-chip');

        expect(groups.map((group) => group.attributes('aria-label'))).toEqual(['Status filter', 'Owner filter']);
        expect(groups[0]!.text()).toContain('Statusis any ofOn track, At risk');
        expect(valueButton(wrapper, 'Status').attributes('aria-label')).toBe('Status is any of On track, At risk. Change');
        expect(groups[0]!.findAll('[style*="background-color"]')).toHaveLength(2);
        expect(wrapper.get('[data-filter-add]').text()).toBe('Filter');
        expect(wrapper.get('[role="status"]').text()).toBe('2 filters on');
    });

    it('ticks options in place and keeps the menu open for several choices', async () => {
        const wrapper = chips({ status: ['on-track'] });
        await click(valueButton(wrapper, 'Status').element as HTMLElement);

        expect(menu()?.querySelector('[role="listbox"]')?.getAttribute('aria-multiselectable')).toBe('true');
        expect(option('On track').getAttribute('aria-selected')).toBe('true');

        await click(option('At risk'));
        expect(model(wrapper)).toEqual({ status: ['on-track', 'at-risk'] });
        expect(menu()).not.toBeNull();

        await click(option('On track'));
        expect(model(wrapper)).toEqual({ status: ['at-risk'] });
    });

    it('closes after one choice for a single-choice filter', async () => {
        const wrapper = chips({ owner: 'Ada Okafor' });
        await click(valueButton(wrapper, 'Owner').element as HTMLElement);
        await click(option('Chioma Eze'));

        expect(model(wrapper)).toEqual({ owner: 'Chioma Eze' });
        expect(menu()).toBeNull();
    });

    it('adds a filter from the Filter menu and opens it, and drops it again if nothing is picked', async () => {
        const wrapper = chips({ status: ['done'] });
        await click(wrapper.get('[data-filter-add]').element as HTMLElement);

        const listed = [...document.body.querySelectorAll('.x-filter-menu [role="option"]')].map((item) => item.textContent);
        expect(listed).toEqual(['Owner', 'Updated']);

        await click(option('Owner'));
        await flushPromises();
        expect(wrapper.findAll('.x-filter-chip').map((group) => group.attributes('aria-label'))).toEqual(['Status filter', 'Owner filter']);
        expect(valueButton(wrapper, 'Owner').attributes('aria-label')).toBe('Choose owner');
        expect(menu()?.getAttribute('aria-label')).toBe('Owner');

        document.body.querySelector('.x-filter-menu')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await flushPromises();
        expect(wrapper.findAll('.x-filter-chip')).toHaveLength(1);
        expect(model(wrapper)).toEqual({ status: ['done'] });
    });

    it('removes a filter and moves focus to the next chip, or to Filter', async () => {
        const wrapper = chips({ status: ['done'], owner: 'Ada Okafor' });
        await wrapper.get('[aria-label="Remove the status filter"]').trigger('click');
        await flushPromises();

        expect(model(wrapper)).toEqual({ owner: 'Ada Okafor' });
        expect(document.activeElement).toBe(valueButton(wrapper, 'Owner').element);

        await wrapper.get('[aria-label="Remove the owner filter"]').trigger('click');
        await flushPromises();
        expect(model(wrapper)).toEqual({});
        expect(document.activeElement).toBe(wrapper.get('[data-filter-add]').element);
    });

    it('picks a date range, or opens a calendar for custom dates', async () => {
        const wrapper = chips({ updated: presetValue('last-30-days') });
        await click(valueButton(wrapper, 'Updated').element as HTMLElement);
        await click(option('Last 7 days'));

        expect(model(wrapper).updated).toEqual(presetValue('last-7-days'));
        expect(menu()).toBeNull();

        await click(valueButton(wrapper, 'Updated').element as HTMLElement);
        await click(option('Custom dates'));
        expect(menu()?.querySelector('[data-value]')).not.toBeNull();
        expect(model(wrapper).updated).toEqual(presetValue('last-7-days'));
    });

    it('searches a long list of options', async () => {
        const wrapper = chips({ status: ['done'] }, { searchFrom: 4 });
        await click(valueButton(wrapper, 'Status').element as HTMLElement);

        const search = menu()!.querySelector<HTMLInputElement>('input')!;
        expect(search.getAttribute('aria-label')).toBe('Search status');
        search.value = 'risk';
        search.dispatchEvent(new Event('input'));
        await flushPromises();

        expect([...menu()!.querySelectorAll('[role="option"]')].map((item) => item.textContent?.trim())).toEqual(['At risk']);
    });

    it('offers Clear once two filters are on', async () => {
        const wrapper = chips({ status: ['done'] });
        expect(wrapper.find('[data-filter-clear]').exists()).toBe(false);

        await wrapper.setProps({ modelValue: { status: ['done'], owner: 'Ada Okafor' } });
        await wrapper.get('[data-filter-clear]').trigger('click');
        expect(model(wrapper)).toEqual({});
    });

    it('leaves out the Filter button once every filter is on', () => {
        const wrapper = chips({ status: ['done'], owner: 'Ada Okafor', updated: presetValue('this-month') });
        expect(wrapper.find('[data-filter-add]').exists()).toBe(false);
    });
});

describe('XTable with filter chips', () => {
    it('shows the filters as chips in place of the Filters button and its strip', async () => {
        const table = useXTable<{ id: number; status: string }>({
            id: 'filter-chips-test',
            columns: [{ key: 'status', label: 'Status' }],
            filters: [filters[0]!],
            pagination: false,
        });
        table.setFilters({ status: ['done'] });
        const rows = [
            { id: 1, status: 'done' },
            { id: 2, status: 'planned' },
        ];
        const wrapper = mount(XTable as Component, { props: { table, rows, filterChips: true }, attachTo: document.body });
        wrappers.push(wrapper);

        expect(wrapper.find('.x-filter-chips').exists()).toBe(true);
        expect(wrapper.findAll('button').some((button) => button.text().startsWith('Filters'))).toBe(false);
        expect(wrapper.find('.x-chip').exists()).toBe(false);
        expect(wrapper.findAll('tbody tr')).toHaveLength(1);

        await wrapper.get('[aria-label="Remove the status filter"]').trigger('click');
        expect(table.filterValues).toEqual({});
        expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    });
});
