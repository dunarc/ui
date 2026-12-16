import type { XKanbanCard, XKanbanColumn, XKanbanId } from './types';

/** The cards of one column, in the order they come in the list. */
export function cardsIn<T extends XKanbanCard>(cards: T[], column: XKanbanId): T[] {
    return cards.filter((card) => card.column === column);
}

/** Whether a column can take one more card that comes from another column. */
export function hasRoom(cards: XKanbanCard[], column: XKanbanColumn, moving?: XKanbanId): boolean {
    if (column.limit === undefined) {
        return true;
    }

    return cardsIn(cards, column.id).filter((card) => card.id !== moving).length < column.limit;
}

/**
 * Moves a card to a place in a column and returns every card in the new order.
 * The other cards keep their order, and the list is a new array, so it can go straight back into v-model.
 */
export function moveCard<T extends XKanbanCard>(cards: T[], id: XKanbanId, to: XKanbanId, index: number): T[] {
    const card = cards.find((item) => item.id === id);

    if (!card) {
        return cards;
    }

    const rest = cards.filter((item) => item.id !== id);
    const target = cardsIn(rest, to);
    const moved = { ...card, column: to };
    const place = Math.max(0, Math.min(index, target.length));

    if (place < target.length) {
        rest.splice(rest.indexOf(target[place]!), 0, moved);
    } else if (target.length) {
        rest.splice(rest.indexOf(target.at(-1)!) + 1, 0, moved);
    } else {
        rest.push(moved);
    }

    return rest;
}
