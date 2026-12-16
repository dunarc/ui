// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { cardsIn, moveCard, XKanban } from './kanban';
import type { XKanbanCard, XKanbanColumn } from './kanban';
import { hasRoom } from './kanban/move';

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'doing', label: 'Doing', limit: 2 },
    { id: 'done', label: 'Done' },
];

const start = (): XKanbanCard[] => [
    { id: 1, column: 'todo', title: 'Call the bank' },
    { id: 2, column: 'todo', title: 'Send invoices' },
    { id: 3, column: 'doing', title: 'Fix search' },
    { id: 4, column: 'done', title: 'Renew domain' },
];

const wrappers: VueWrapper[] = [];

function board(props: Record<string, unknown> = {}) {
    const wrapper = mount(XKanban, {
        props: {
            label: 'Tasks',
            columns,
            modelValue: start(),
            'onUpdate:modelValue': (cards: XKanbanCard[]) => wrapper.setProps({ modelValue: cards }),
            ...props,
        },
        attachTo: document.body,
    });
    wrappers.push(wrapper);

    return wrapper;
}

const card = (wrapper: VueWrapper, id: number) => wrapper.get(`[data-kanban-card="${id}"]`);
const titles = (wrapper: VueWrapper, column: number) => wrapper.findAll('[data-kanban-column]')[column]!.findAll('[data-kanban-card]').map((item) => item.text());
const heard = (wrapper: VueWrapper) => wrapper.get('[role="status"]').text();

async function press(wrapper: VueWrapper, id: number, ...keys: string[]) {
    for (const key of keys) {
        await card(wrapper, id).trigger('keydown', { key });
        await nextTick();
    }
}

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('moveCard', () => {
    it('puts a card before the card at the index in another column', () => {
        const cards = moveCard(start(), 1, 'done', 0);

        expect(cardsIn(cards, 'done').map((item) => item.id)).toEqual([1, 4]);
        expect(cardsIn(cards, 'todo').map((item) => item.id)).toEqual([2]);
        expect(cards.find((item) => item.id === 1)!.column).toBe('done');
    });

    it('puts a card after the last one when the index is past the end', () => {
        expect(cardsIn(moveCard(start(), 1, 'doing', 5), 'doing').map((item) => item.id)).toEqual([3, 1]);
    });

    it('moves a card down its own column', () => {
        expect(cardsIn(moveCard(start(), 1, 'todo', 1), 'todo').map((item) => item.id)).toEqual([2, 1]);
    });

    it('leaves the list it was given alone', () => {
        const cards = start();
        moveCard(cards, 1, 'done', 0);

        expect(cards[0]).toEqual({ id: 1, column: 'todo', title: 'Call the bank' });
    });
});

describe('hasRoom', () => {
    it('follows the limit, and does not count the card being moved', () => {
        const full = [...start(), { id: 5, column: 'doing' }];

        expect(hasRoom(start(), columns[1]!)).toBe(true);
        expect(hasRoom(full, columns[1]!)).toBe(false);
        expect(hasRoom(full, columns[1]!, 3)).toBe(true);
        expect(hasRoom(full, columns[0]!)).toBe(true);
    });
});

describe('XKanban', () => {
    it('shows the columns, their cards and counts', () => {
        const wrapper = board();

        expect(wrapper.get('[role="region"]').attributes('aria-label')).toBe('Tasks');
        expect(titles(wrapper, 0)).toEqual(['Call the bank', 'Send invoices']);
        expect(wrapper.findAll('[data-kanban-column]')[1]!.text()).toContain('1 / 2');
        expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(1);
    });

    it('moves a card to another column with the keyboard', async () => {
        const wrapper = board();

        await press(wrapper, 1, ' ');
        expect(heard(wrapper)).toContain('Picked up Call the bank, in To do, place 1 of 2');

        await press(wrapper, 1, 'ArrowRight', 'ArrowRight', 'ArrowDown');
        expect(heard(wrapper)).toContain('Done, place 2 of 2');

        await press(wrapper, 1, ' ');
        const [move] = wrapper.emitted('move')![0] as [{ card: XKanbanCard; from: string; to: string; index: number }];

        expect(move).toMatchObject({ from: 'todo', to: 'done', index: 1 });
        expect(titles(wrapper, 2)).toEqual(['Renew domain', 'Call the bank']);
        expect(heard(wrapper)).toBe('Call the bank dropped in Done, place 2 of 2.');
    });

    it('puts the card back on Escape', async () => {
        const wrapper = board();

        await press(wrapper, 2, ' ', 'ArrowUp', 'Escape');

        expect(titles(wrapper, 0)).toEqual(['Call the bank', 'Send invoices']);
        expect(wrapper.emitted('move')).toBeUndefined();
        expect(heard(wrapper)).toContain('Move cancelled');
    });

    it('will not move a card into a full column', async () => {
        const wrapper = board({ modelValue: [...start(), { id: 5, column: 'doing', title: 'Second' }] });

        await press(wrapper, 1, ' ', 'ArrowRight');
        expect(heard(wrapper)).toBe('Doing cannot take Call the bank, it is full.');

        await press(wrapper, 1, ' ');
        expect(wrapper.emitted('move')).toBeUndefined();
    });

    it('asks canMove first', async () => {
        const wrapper = board({ canMove: ({ to }: { to: string }) => to !== 'doing' });

        await press(wrapper, 1, ' ', 'ArrowRight');
        expect(heard(wrapper)).toContain('Doing cannot take');

        await press(wrapper, 1, 'Escape');
        expect(titles(wrapper, 1)).toEqual(['Fix search']);
    });

    it('moves focus with the arrow keys and opens a card with Enter', async () => {
        const wrapper = board();

        await press(wrapper, 1, 'ArrowDown');
        expect(document.activeElement).toBe(card(wrapper, 2).element);

        await press(wrapper, 2, 'ArrowRight');
        expect(document.activeElement).toBe(card(wrapper, 3).element);

        await press(wrapper, 3, 'Enter');
        expect(wrapper.emitted('open')![0]).toEqual([expect.objectContaining({ id: 3 })]);
    });

    it('opens a card on click', async () => {
        const wrapper = board();
        await card(wrapper, 4).trigger('click');

        expect(wrapper.emitted('open')![0]).toEqual([expect.objectContaining({ id: 4 })]);
    });

    it('has a plus button on each column when addable, turned off when full', async () => {
        const wrapper = board({ addable: true, modelValue: [...start(), { id: 5, column: 'doing' }] });
        const buttons = wrapper.findAll('button[aria-label^="Add to"]');

        expect(buttons).toHaveLength(3);
        expect(buttons[1]!.attributes('disabled')).toBeDefined();

        await buttons[0]!.trigger('click');
        expect(wrapper.emitted('add')![0]).toEqual([columns[0]]);
    });

    it('does not pick up cards when disabled', async () => {
        const wrapper = board({ disabled: true });

        await press(wrapper, 1, ' ', 'ArrowRight', ' ');

        expect(wrapper.emitted('move')).toBeUndefined();
        expect(titles(wrapper, 0)).toEqual(['Call the bank', 'Send invoices']);
    });

    it('shows the empty text in a column with no cards', () => {
        const wrapper = board({ modelValue: start().filter((item) => item.column !== 'done') });

        expect(wrapper.findAll('[data-kanban-column]')[2]!.text()).toContain('No cards');
    });
});
