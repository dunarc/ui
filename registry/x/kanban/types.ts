export type XKanbanId = string | number;

export type XKanbanColumn = {
    id: XKanbanId;
    label: string;
    /** A dot before the label, any CSS colour such as 'var(--success)'. */
    color?: string;
    /** The most cards it takes. The count shows as "3 / 5", and a full column refuses more. */
    limit?: number;
};

/** A card needs its own id and the id of its column. Anything else is yours, for the card slot. */
export type XKanbanCard = {
    id: XKanbanId;
    column: XKanbanId;
    /** Shown when there is no card slot. */
    title?: string;
};

export type XKanbanMove<T extends XKanbanCard = XKanbanCard> = {
    card: T;
    from: XKanbanId;
    to: XKanbanId;
    /** Its place in the new column, from 0. */
    index: number;
    /** Every card, in their new order. */
    cards: T[];
};
