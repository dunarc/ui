export type XEmojiKind = 'smileys' | 'people' | 'nature' | 'food' | 'travel' | 'activities' | 'objects' | 'symbols' | 'flags';

/** A line in the list: the emoji, its name, more words to search for, whether it has skin tones, and its version when that is recent. */
export type XEmojiRow = [emoji: string, name: string, words: string, tones?: boolean, since?: number];

export interface XEmoji {
    /** The emoji, or a code of your own for a picture, such as `:logo:`. */
    emoji: string;
    /** Read out by screen readers and used by the search. */
    name: string;
    /** More words that find it, with spaces between them. */
    words?: string;
    /** It comes in skin tones. */
    tones?: boolean;
    /** A picture in place of an emoji, such as your logo. */
    src?: string;
}

export interface XEmojiGroup {
    title: string;
    emojis: XEmoji[];
}

export interface XEmojiPickerLabels extends Record<XEmojiKind, string> {
    /** Names the picker for screen readers. */
    title: string;
    search: string;
    /** Names the row of kinds. */
    kinds: string;
    recent: string;
    /** On the button that picks a skin tone. */
    tone: string;
    /** The names of the six tones, from none to dark. */
    tones: string[];
    /** Over the results of a search. `{count}` is filled in. */
    found: string;
    foundOne: string;
    /** Nothing was found. `{query}` is filled in. */
    none: string;
    noneHint: string;
}

export interface XEmojiPickerOptions {
    /** Your own groups, in place of every emoji. */
    groups?: XEmojiGroup[];
    /** Groups of your own before the others, such as your logo and team faces. */
    custom?: XEmojiGroup[];
    /** The search field. */
    search?: boolean;
    /** The row of kinds. */
    kinds?: boolean;
    /** The button for skin tones. */
    tones?: boolean;
    /** The name of the emoji under the pointer, at the bottom. */
    preview?: boolean;
    /** How many recently used ones to remember, or 0 for none. */
    recent?: number;
    /** How many are in a row. */
    columns?: number;
    labels?: Partial<XEmojiPickerLabels>;
}
