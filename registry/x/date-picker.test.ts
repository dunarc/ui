// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { datePresetRange, XDatePicker } from './date-picker';
import { dayPresetDate, resolveDayPresets, resolvePresets } from './date-picker/presets';
import { presetRange } from './table/dates';

let wideScreen = true;

beforeAll(() => {
    // Layout features that jsdom does not have.
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView = () => {};
    Element.prototype.hasPointerCapture = () => false;
    window.matchMedia = vi.fn().mockImplementation(() => ({ matches: wideScreen, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    document.body.replaceChildren();
    wideScreen = true;
});

/** Mounts with a working v-model, opens the calendar, and returns the live value. */
async function open(props: Record<string, unknown>, initial: unknown = null) {
    const value = ref(initial);
    const wrapper = mount(
        defineComponent(() => () => h(XDatePicker as never, { label: 'Period', ...props, modelValue: value.value, 'onUpdate:modelValue': (next: unknown) => (value.value = next) })),
        { attachTo: document.body },
    );

    await wrapper.get('button').trigger('click');
    await flushPromises();

    return { value, wrapper };
}

const cell = (iso: string) => document.querySelector<HTMLElement>(`[data-value="${iso}"]:not([data-outside-view])`)!;

async function day(iso: string): Promise<void> {
    cell(iso).click();
    await flushPromises();
}

const presetButtons = () => [...document.querySelectorAll<HTMLButtonElement>('[role=group][aria-label="Quick ranges"] button')];

describe('date presets', () => {
    // A Sunday, so the week and month edges are easy to check.
    const now = new Date(2026, 2, 1);

    it('count back from today, with weeks from Monday', () => {
        expect(datePresetRange('last-7-days', now)).toEqual({ start: '2026-02-23', end: '2026-03-01' });
        expect(datePresetRange('last-week', now)).toEqual({ start: '2026-02-16', end: '2026-02-22' });
        expect(datePresetRange('last-month', now)).toEqual({ start: '2026-02-01', end: '2026-02-28' });
        expect(datePresetRange('this-month', now)).toEqual({ start: '2026-03-01', end: '2026-03-01' });
    });

    it('give the table the same ranges', () => {
        expect(presetRange('last-30-days', now)).toEqual({ preset: 'last-30-days', ...datePresetRange('last-30-days', now) });
    });

    it('take names or your own ranges', () => {
        const quarter = { label: 'This quarter', range: () => ({ start: '2026-01-01', end: '2026-03-31' }) };

        expect(resolvePresets(true, now).map(({ label }) => label)).toEqual(['Today', 'Last 7 days', 'Last 30 days', 'This month', 'Last month']);
        expect(resolvePresets(['today', quarter], now)).toEqual([
            { label: 'Today', range: { start: '2026-03-01', end: '2026-03-01' } },
            { label: 'This quarter', range: { start: '2026-01-01', end: '2026-03-31' } },
        ]);
        expect(resolvePresets(false)).toEqual([]);
    });

    it('count days on from today for a single date', () => {
        // Sunday 1 March 2026.
        expect(dayPresetDate('tomorrow', now)).toBe('2026-03-02');
        expect(dayPresetDate('next-monday', now)).toBe('2026-03-02');
        expect(dayPresetDate('next-friday', now)).toBe('2026-03-06');
        expect(dayPresetDate('next-friday', new Date(2026, 2, 6))).toBe('2026-03-13');
        expect(dayPresetDate('in-2-weeks', now)).toBe('2026-03-15');
        expect(dayPresetDate('end-of-month', now)).toBe('2026-03-31');
        expect(resolveDayPresets([{ label: 'Launch day', date: () => '2026-04-01' }], now)).toEqual([{ label: 'Launch day', date: '2026-04-01' }]);
    });
});

describe('XDatePicker', () => {
    it('picks a range from the presets and closes', async () => {
        const { value, wrapper } = await open({ mode: 'range', presets: true });
        const lastWeek = datePresetRange('last-7-days');

        expect(presetButtons().map((button) => button.textContent!.trim())).toEqual(['Today', 'Last 7 days', 'Last 30 days', 'This month', 'Last month']);
        // Presets already offer Today, so the button under the calendar goes.
        expect([...document.querySelectorAll('button')].filter((button) => button.textContent!.trim() === 'Today')).toHaveLength(1);

        presetButtons()[1]!.click();
        await flushPromises();

        expect(value.value).toEqual(lastWeek);
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');

        await wrapper.get('button').trigger('click');
        await flushPromises();
        expect(presetButtons()[1]!.getAttribute('aria-pressed')).toBe('true');
    });

    it('turns off presets that fall outside min and max', async () => {
        const min = datePresetRange('last-7-days').start;
        const outside = resolvePresets(true).filter(({ range }) => range.start < min).map(({ label }) => label);

        await open({ mode: 'range', presets: true, min });

        expect(outside).toContain('Last 30 days');
        expect(presetButtons().filter((button) => button.disabled).map((button) => button.textContent!.trim())).toEqual(outside);
    });

    it('shows range presets in range mode only', async () => {
        await open({ presets: true }, '2026-12-18');

        expect(presetButtons()).toHaveLength(0);
    });

    it('picks a single date from its presets above the calendar, and closes', async () => {
        const { value, wrapper } = await open({ presets: ['next-friday', 'in-2-weeks', 'end-of-month'] });
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('[role=group][aria-label="Quick dates"] button')];

        expect(buttons.map((button) => button.textContent!.trim())).toEqual(['Next Friday', 'In 2 weeks', 'End of month']);
        // The presets take the place of the Today button.
        expect([...document.querySelectorAll('button')].filter((button) => button.textContent!.trim() === 'Today')).toHaveLength(0);

        buttons[1]!.click();
        await flushPromises();

        expect(value.value).toBe(dayPresetDate('in-2-weeks'));
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    });

    it('opens from a button of your own', async () => {
        const value = ref<string | null>('2027-01-29');
        const wrapper = mount(
            defineComponent(() => () =>
                h(XDatePicker as never, { modelValue: value.value, 'onUpdate:modelValue': (next: string) => (value.value = next), 'aria-label': 'Due date' }, {
                    trigger: ({ display }: { display: string }) => h('button', { type: 'button', class: 'chip' }, display),
                }),
            ),
            { attachTo: document.body },
        );

        expect(wrapper.find('.x-date-picker').exists()).toBe(false);
        expect(wrapper.get('.chip').text()).toContain('2027');

        await wrapper.get('.chip').trigger('click');
        await flushPromises();
        await day('2027-01-08');

        expect(value.value).toBe('2027-01-08');
    });

    it('strikes through blocked days and will not pick them', async () => {
        const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T12:00`).getDay());
        const { value } = await open({ disabledDates: weekend }, '2026-12-18');

        // 19 December 2026 is a Saturday.
        expect(cell('2026-12-19').hasAttribute('data-unavailable')).toBe(true);
        expect(cell('2026-12-19').getAttribute('aria-disabled')).toBe('true');
        expect(cell('2026-12-17').hasAttribute('data-unavailable')).toBe(false);

        await day('2026-12-19');
        expect(value.value).toBe('2026-12-18');

        await day('2026-12-17');
        expect(value.value).toBe('2026-12-17');
    });

    it('lets a range cross blocked days, but not end on one', async () => {
        const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T12:00`).getDay());
        const { value } = await open({ mode: 'range', disabledDates: weekend }, { start: '2026-12-01', end: '2026-12-02' });

        await day('2026-12-18');
        await day('2026-12-20');
        expect(value.value).toEqual({ start: '2026-12-01', end: '2026-12-02' });

        await day('2026-12-22');
        expect(value.value).toEqual({ start: '2026-12-18', end: '2026-12-22' });
    });

    it('says why a day is blocked when it is given a reason', async () => {
        const closed = (iso: string) => (iso === '2026-12-25' ? 'Public holiday: Christmas Day' : iso === '2026-12-24');
        const { value } = await open({ disabledDates: closed }, '2026-12-18');
        const point = (element: Element) => element.dispatchEvent(Object.assign(new Event('pointermove', { bubbles: true }), { pointerType: 'mouse', clientX: 0, clientY: 0 }));

        expect(cell('2026-12-25').hasAttribute('data-unavailable')).toBe(true);
        expect(cell('2026-12-24').hasAttribute('data-unavailable')).toBe(true);

        point(cell('2026-12-25'));
        await vi.waitFor(() => expect(document.querySelector('.x-tooltip[data-state$=open] [role=tooltip]')?.textContent).toContain('Public holiday: Christmas Day'));
        expect(cell('2026-12-25').getAttribute('aria-describedby')).toBeTruthy();

        await day('2026-12-25');
        expect(value.value).toBe('2026-12-18');
    });

    it('draws a picked range as one band, square between its two ends', async () => {
        await open({ mode: 'range' }, { start: '2026-12-07', end: '2026-12-10' });

        expect(document.querySelector('.x-date-range')).not.toBeNull();
        expect(cell('2026-12-07').hasAttribute('data-selection-start')).toBe(true);
        expect(cell('2026-12-08').hasAttribute('data-selected')).toBe(true);
        expect(cell('2026-12-10').hasAttribute('data-selection-end')).toBe(true);
    });

    it('keeps the band square when the range ends in a month that is not showing', async () => {
        await open({ mode: 'range' }, { start: '2026-11-14', end: '2026-12-13' });

        expect(cell('2026-11-14').hasAttribute('data-selection-start')).toBe(true);
        expect(document.querySelector('[data-selection-end]:not([data-outside-view])')).toBeNull();
        expect(document.querySelector('.x-date-range')!.hasAttribute('data-complete')).toBe(true);
    });

    it('shows two months side by side on wide screens', async () => {
        await open({ mode: 'range', months: 2 }, { start: '2026-12-28', end: '2027-01-04' });

        expect(document.querySelectorAll('table')).toHaveLength(2);
        expect(cell('2027-01-04').hasAttribute('data-selection-end')).toBe(true);
    });

    it('keeps one month on phones', async () => {
        wideScreen = false;
        await open({ mode: 'range', months: 2 }, { start: '2026-12-28', end: '2027-01-04' });

        expect(document.querySelectorAll('table')).toHaveLength(1);
    });

    it('has no accessibility errors with presets, blocked days and two months', async () => {
        await open({ mode: 'range', months: 2, presets: true, disabledDates: (iso: string) => iso.endsWith('-25') }, { start: '2026-12-06', end: '2026-12-12' });

        const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false }, 'aria-hidden-focus': { enabled: false } } });

        expect(result.violations.map((violation) => violation.id)).toEqual([]);
    });
});
