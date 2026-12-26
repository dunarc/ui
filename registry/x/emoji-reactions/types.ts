export interface XEmojiChoice {
    emoji: string;
    /** Read out by screen readers and used by the search, such as "Party". */
    name: string;
}

export interface XEmojiReaction extends XEmojiChoice {
    /** Everyone who picked it, with you. */
    count: number;
    /** You picked it. */
    mine?: boolean;
    /** Names to show on hover, without yours. The rest of the count is "and 3 others". */
    people?: string[];
}

export interface XEmojiReactionsLabels {
    /** Names the whole row. */
    reactions: string;
    add: string;
    pick: string;
    more: string;
    search: string;
    /** No emoji has the name that was searched for. */
    none: string;
    you: string;
    /** `{names}` and `{count}` are filled in. */
    others: string;
    other: string;
    /** On the button that shows the folded ones. `{count}` is filled in. */
    show: string;
}
