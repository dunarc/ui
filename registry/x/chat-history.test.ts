// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { chatHistoryLabels, XChatHistory, type XChatHistoryItem } from './chat-history';
import { excerptOf, groupChats, markFound } from './chat-history/groups';

const now = new Date('2026-12-26T12:00:00');
const chats: XChatHistoryItem[] = [
    { id: 1, title: 'Prices', at: '2026-11-02T09:00:00', pinned: true },
    { id: 2, title: 'Letter to the landlord', at: '2026-12-26T11:00:00', text: 'The roof has been leaking since Monday.' },
    { id: 3, title: 'Names', at: '2026-12-25T23:59:00', unread: true },
    { id: 4, title: 'Menu', at: '2026-12-20T09:00:00', busy: true },
];

const show = (props: Record<string, unknown> = {}) => mount(XChatHistory, { props: { chats, drawer: false, ...props } as never, attachTo: document.body });
type List = ReturnType<typeof show>;
const rows = (list: List) => list.findAll('[data-chat]').map((row) => row.text());
let seen: ((entries: { isIntersecting: boolean }[]) => void) | undefined;

async function choose(list: List, title: string, action: string): Promise<void> {
    // The days come in once the list is in the browser, and the rows move into them.
    await nextTick();
    await list.get(`[aria-label="Options for ${title}"]`).trigger('keydown', { key: 'Enter' });
    await vi.advanceTimersByTimeAsync(20);

    const item = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')].find((element) => element.textContent?.trim() === action)!;

    item.click();
    await vi.advanceTimersByTimeAsync(20);
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    globalThis.IntersectionObserver = class {
        constructor(callback: typeof seen) {
            seen = callback;
        }

        observe() {}
        disconnect() {}
    } as never;
    globalThis.CSS ??= { escape: String } as never;
});

beforeEach(() => vi.useFakeTimers({ now }));

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

describe('XChatHistory', () => {
    it('groups by day and marks the open chat', async () => {
        const list = show({ modelValue: 2 });

        await nextTick();
        expect(list.findAll('[role=group] > p').map((title) => title.text())).toEqual(['Pinned', 'Today', 'Yesterday', 'Last week']);
        expect(list.get('[aria-current=page]').text()).toBe('Letter to the landlord');
        expect(rows(list)[3]).toContain('Still answering');
        vi.useRealTimers();
        expect((await axe.run(list.element.parentElement!, { rules: { region: { enabled: false } } })).violations).toEqual([]);
        list.unmount();
    });

    it('searches titles and what was said, and marks the words', async () => {
        const list = show();

        await list.get('input').setValue('ROOF');
        expect(list.findAll('[data-chat]')).toHaveLength(1);
        expect(list.get('mark').text()).toBe('roof');
        await list.get('input').setValue('passport');
        expect(list.text()).toContain('No chat has “passport” in it.');
        list.unmount();

        const remote = show({ remote: true, query: 'passport' });

        expect(remote.findAll('[data-chat]')).toHaveLength(4);
        remote.unmount();
    });

    it('renames in place, with Enter and Escape', async () => {
        const list = show();

        await choose(list, 'Names', 'Rename');
        expect(document.activeElement).toBe(list.get('[data-rename] input').element);
        await list.get('[data-rename] input').setValue('Names for the shop');
        await list.get('[data-rename] input').trigger('keydown', { key: 'Enter' });
        expect(list.emitted('rename')).toEqual([[3, 'Names for the shop']]);

        await choose(list, 'Names', 'Rename');
        await list.get('[data-rename] input').setValue('Something else');
        await list.get('[data-rename] input').trigger('keydown', { key: 'Escape' });
        expect(list.emitted('rename')).toHaveLength(1);
        list.unmount();
    });

    it('deletes only after the time to undo, which waits under the pointer', async () => {
        const deleted = vi.fn();
        const list = show({ onDelete: deleted });

        await choose(list, 'Names', 'Delete');
        expect(rows(list)).toHaveLength(3);
        await list.findAll('button').find((button) => button.text() === 'Undo')!.trigger('click');
        expect(rows(list)).toHaveLength(4);
        await vi.advanceTimersByTimeAsync(10_000);
        expect(list.emitted('delete')).toBeUndefined();

        await choose(list, 'Names', 'Delete');
        await list.get('[role=status] > div').trigger('pointerenter');
        await vi.advanceTimersByTimeAsync(10_000);
        expect(list.emitted('delete')).toBeUndefined();
        await list.get('[role=status] > div').trigger('pointerleave');
        await vi.advanceTimersByTimeAsync(6000);
        expect(list.emitted('delete')).toEqual([[3]]);
        expect(rows(list)).toHaveLength(3);

        // Leaving the page does not lose a delete.
        await choose(list, 'Menu', 'Delete');
        list.unmount();
        expect(deleted.mock.calls).toEqual([[3], [4]]);
    });

    it('pins, and offers only the actions you allow', async () => {
        const list = show({ actions: ['pin'] });

        await choose(list, 'Prices', 'Unpin');
        expect(list.emitted('pin')).toEqual([[1, false]]);
        list.unmount();
        expect(show({ actions: [] }).find('[data-options]').exists()).toBe(false);
    });

    it('asks for older chats at the end, and says when they did not load', async () => {
        const list = show({ hasMore: true });

        await nextTick();
        seen!([{ isIntersecting: true }]);
        expect(list.emitted('more')).toHaveLength(1);
        await list.setProps({ hasMore: false, error: true });
        await list.findAll('button').find((button) => button.text() === 'Try again')!.trigger('click');
        expect(list.emitted('retry')).toHaveLength(1);
        list.unmount();
        expect(show({ chats: [] }).text()).toContain('No chats yet');
    });
});

describe('groups', () => {
    it('names older groups after their month', () => {
        const at = (date: string) => groupChats([{ id: 1, title: '', at: date }], chatHistoryLabels, now)[0]!.title;

        expect(at('2026-12-18T00:00:00')).toBe('Last week');
        expect(at('2026-12-17T00:00:00')).toBe('Last month');
        expect(at('2026-10-05T00:00:00')).toBe('October');
        expect(at('2025-10-05T00:00:00')).toBe('October 2025');
    });

    it('marks every place the words are', () => {
        expect(markFound('May may', 'may').map((piece) => [piece.text, piece.found])).toEqual([['May', true], [' ', false], ['may', true]]);
        expect(markFound('May', '')).toEqual([{ text: 'May', found: false }]);
        expect(excerptOf('We should set the prices well before the December rush begins', 'december')).toBe('…well before the December rush begins');
    });
});
