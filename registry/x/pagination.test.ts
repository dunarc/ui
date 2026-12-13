// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { pageList, XPagination } from './pagination';

const wrappers: VueWrapper[] = [];

function show(props: Record<string, unknown>) {
    const wrapper = mount(XPagination, { props, attachTo: document.body });
    wrappers.push(wrapper);

    return wrapper;
}

/** Finds a button in the pagination mounted last, so nothing left in the page from an earlier test can answer. */
const button = (name: string) => [...wrappers.at(-1)!.element.querySelectorAll('button')].find((element) => (element.getAttribute('aria-label') ?? element.textContent!.trim()) === name)!;
/** Opens the rows per page menu with the keyboard and picks a size. */
async function pickSize(size: string): Promise<void> {
    const trigger = [...document.querySelectorAll('button')].find((element) => element.getAttribute('aria-label')?.startsWith('Rows per page'))!;

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')].find((element) => element.textContent!.trim() === size)!.click();
    await flushPromises();
}

const summary = () => document.querySelector('nav p')?.textContent?.trim();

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

describe('XPagination', () => {
    it('keeps page buttons in place', () => {
        expect(pageList(1, 3)).toEqual([1, 2, 3]);
        expect(pageList(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    });

    it('moves between pages and says which rows show', async () => {
        const wrapper = show({ page: 3, total: 196, 'onUpdate:page': (page: number) => wrapper.setProps({ page }) });

        expect(summary()).toBe('Showing 21–30 of 196');
        expect(button('Page 3').getAttribute('aria-current')).toBe('page');

        button('Next page').click();
        await flushPromises();

        expect(summary()).toBe('Showing 31–40 of 196');
        expect(wrapper.emitted('change')).toEqual([[{ page: 4, perPage: 10 }]]);
    });

    it('looks as it did when no new props are given', () => {
        show({ page: 1, total: 196 });

        expect(document.body.textContent).not.toContain('Rows per page');
        expect([...document.querySelectorAll('button')].map((element) => element.getAttribute('aria-label') ?? element.textContent!.trim())).toEqual([
            'Previous page',
            'Page 1',
            'Page 2',
            'Page 3',
            'Page 4',
            'Page 5',
            'Page 20',
            'Next page',
        ]);
    });

    it('offers rows per page, and keeps the first row on screen when the size changes', async () => {
        const wrapper = show({ page: 3, perPage: 10, total: 196, perPageOptions: [10, 25, 50] });

        expect(button('Rows per page, 10')).toBeDefined();

        // Row 21 is on page 3 at 10 a page, and on page 1 at 25 a page.
        await pickSize('25');

        expect(wrapper.emitted('update:perPage')).toEqual([[25]]);
        expect(wrapper.emitted('update:page')).toEqual([[1]]);
        expect(wrapper.emitted('change')).toEqual([[{ page: 1, perPage: 25 }]]);
    });

    it('moves to the page that holds the first row when the size shrinks', async () => {
        const wrapper = show({ page: 2, perPage: 50, total: 196, perPageOptions: [10, 25, 50] });

        await pickSize('10');

        // Row 51 is on page 6 at 10 a page.
        expect(wrapper.emitted('change')).toEqual([[{ page: 6, perPage: 10 }]]);
    });

    it('hides rows per page when the whole list fits in the smallest size', () => {
        show({ total: 8, perPageOptions: [10, 25, 50] });

        expect(button('Rows per page, 10')).toBeUndefined();
    });

    it('shows only Previous and Next for cursors, and sends the cursor pressed', async () => {
        const wrapper = show({ previous: null, next: 'eyJpZCI6NzV9', total: 196 });

        expect(summary()).toBeUndefined();
        expect(button('Page 1')).toBeUndefined();
        expect(button('Previous').disabled).toBe(true);

        button('Next').click();
        await flushPromises();

        expect(wrapper.emitted('cursor')).toEqual([['eyJpZCI6NzV9']]);
    });

    it('hides Previous and Next when everything fits on one page', () => {
        show({ previous: null, next: null });

        expect(button('Previous')).toBeUndefined();
        expect(button('Next')).toBeUndefined();
    });

    it('locks every button while loading', () => {
        show({ page: 3, total: 196, disabled: true });

        expect([...document.querySelectorAll('button')].every((element) => element.disabled)).toBe(true);
    });
});
