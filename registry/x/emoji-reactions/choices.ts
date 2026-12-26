import type { XEmojiChoice, XEmojiReactionsLabels } from './types';

/** The six in the picker, unless `emojis` says otherwise. */
export const quickEmojis: XEmojiChoice[] = [
    { emoji: '👍', name: 'Thumbs up' },
    { emoji: '❤️', name: 'Heart' },
    { emoji: '😂', name: 'Laughing' },
    { emoji: '🎉', name: 'Party' },
    { emoji: '🚀', name: 'Rocket' },
    { emoji: '👀', name: 'Eyes' },
];

export const emojiReactionsLabels: XEmojiReactionsLabels = {
    reactions: 'Reactions',
    add: 'Add a reaction',
    pick: 'Pick a reaction',
    more: 'More emoji',
    search: 'Search emoji',
    none: 'No emoji found',
    you: 'You',
    others: '{names} and {count} others',
    other: '{names} and 1 other',
    show: 'Show {count} more reactions',
};
