import type { XEmoji, XEmojiKind, XEmojiPickerLabels } from './types';

export const emojiKinds: XEmojiKind[] = ['smileys', 'people', 'nature', 'food', 'travel', 'activities', 'objects', 'symbols', 'flags'];

export const emojiPickerLabels: XEmojiPickerLabels = {
    title: 'Pick an emoji',
    search: 'Search emoji',
    kinds: 'Kinds of emoji',
    recent: 'Recently used',
    smileys: 'Smileys',
    people: 'People',
    nature: 'Animals and nature',
    food: 'Food and drink',
    travel: 'Travel and places',
    activities: 'Activities',
    objects: 'Objects',
    symbols: 'Symbols',
    flags: 'Flags',
    tone: 'Skin tone',
    tones: ['No skin tone', 'Light', 'Medium light', 'Medium', 'Medium dark', 'Dark'],
    found: '{count} emoji',
    foundOne: '1 emoji',
    none: 'Nothing for “{query}”',
    noneHint: 'Try a feeling, a thing or a color.',
};

const tones = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];

/** The emoji in a skin tone, from 0 for none to 5 for dark. The tone goes after everyone in it, and not after the hands they hold. */
export function inTone(emoji: string, tone: number): string {
    return tone ? emoji.replace(/(?!🤝\u200D)(\p{Emoji_Modifier_Base})\uFE0F?/gu, `$1${tones[tone]}`) : emoji;
}

/** Every word of the search has to start a word of the emoji. Names that start with it come first. */
export function findEmojis(emojis: XEmoji[], query: string): XEmoji[] {
    // Without its last e, "celebrate" also finds celebration, and "smile" finds smiling.
    const words = query.trim().toLowerCase().split(/\s+/).map((word) => (word.length > 4 ? word.replace(/e$/, '') : word));
    const starts = ({ name }: XEmoji) => name.toLowerCase().startsWith(words[0]!);
    const unique = [...new Map(emojis.map((emoji) => [emoji.emoji, emoji])).values()];
    const found = unique.filter((emoji) => {
        const text = ` ${emoji.name} ${emoji.words ?? ''}`.toLowerCase();

        return words.every((word) => text.includes(` ${word}`));
    });

    return [...found.filter(starts), ...found.filter((emoji) => !starts(emoji))];
}

/** Whether this device has a picture for an emoji. One that it lacks shows as a box, or as letters, in the color of the text. */
function canDraw(context: CanvasRenderingContext2D, emoji: string): boolean {
    const [black, white] = ['#000', '#fff'].map((color) => {
        context.clearRect(0, 0, 32, 32);
        context.fillStyle = color;
        context.fillText(emoji, 0, 24);

        return context.getImageData(0, 0, 32, 32).data.join();
    });

    // An emoji made of others falls apart into them when it is not known.
    return black === white && context.measureText(emoji).width < context.measureText('😀').width * 1.5;
}

/** Finds out which emoji this device can draw, by trying one from each recent version. */
export function deviceEmojis(samples: Map<number, string>): { newest: number; flags: boolean } {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    if (context) {
        context.font = '20px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    }

    // Some browsers keep pages from reading a canvas. Then only the newest ones are left out.
    if (!context || !canDraw(context, '😀')) {
        return { newest: 15, flags: true };
    }

    const drawn = [...samples].filter(([, emoji]) => canDraw(context, emoji)).map(([version]) => version);

    return { newest: Math.max(0, ...drawn), flags: canDraw(context, '🇳🇬') };
}

const RECENT = 'emoji-recent';
const TONE = 'emoji-tone';

export function readRecent(): XEmoji[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(RECENT) ?? '[]');

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export function saveRecent({ emoji, name, src }: XEmoji, most: number): void {
    const others = readRecent().filter((recent) => recent.emoji !== emoji);

    save(RECENT, JSON.stringify([{ emoji, name, src }, ...others].slice(0, most)));
}

export function readTone(): number {
    try {
        return Number(localStorage.getItem(TONE)) || 0;
    } catch {
        return 0;
    }
}

export function saveTone(tone: number): void {
    save(TONE, String(tone));
}

/** Storage can be full or switched off, and the picker works without it. */
function save(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Nothing is remembered.
    }
}
