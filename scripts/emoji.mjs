// Writes the list of emoji for the emoji picker, from the lists that Unicode publishes.
// Run it once a year, when a new version of Emoji is out. Usage: node scripts/emoji.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cldr = 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json';
const kinds = {
    'Smileys & Emotion': 'smileys',
    'People & Body': 'people',
    'Animals & Nature': 'nature',
    'Food & Drink': 'food',
    'Travel & Places': 'travel',
    Activities: 'activities',
    Objects: 'objects',
    Symbols: 'symbols',
    Flags: 'flags',
};
/** Older ones are drawn by every device that is still in use. */
const known = 14;
const light = '\u{1F3FB}';

async function read(url, as) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`${url} answered ${response.status}`);
    }

    return response[as]();
}

const [list, words, derived, license] = await Promise.all([
    read('https://unicode.org/Public/emoji/latest/emoji-test.txt', 'text'),
    read(`${cldr}/cldr-annotations-full/annotations/en/annotations.json`, 'json'),
    read(`${cldr}/cldr-annotations-derived-full/annotationsDerived/en/annotations.json`, 'json'),
    read('https://www.unicode.org/license.txt', 'text'),
]);
const notes = { ...words.annotations.annotations, ...derived.annotationsDerived.annotations };

const rows = [];
let group = '';

for (const line of list.split('\n')) {
    group = /^# group: (.+)$/.exec(line)?.[1] ?? group;

    const [, emoji, version, name] = /; fully-qualified\s+# (\S+) E([\d.]+) (.+)$/.exec(line) ?? [];

    if (emoji && kinds[group]) {
        rows.push({ kind: kinds[group], emoji, version: Number(version), name });
    }
}

/** The same rule as `inTone` in the picker: the tone goes after everyone in the emoji, and not after the hands they hold. */
const dyed = (emoji) => emoji.replace(/(?!🤝\u200D)(\p{Emoji_Modifier_Base})\uFE0F?/gu, `$1${light}`);
const all = new Set(rows.map(({ emoji }) => emoji));
const quoted = (text) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

function rowOf({ emoji, version, name }) {
    const plain = name.replace(/^flag: /, '').replace(/^keycap: /, 'keycap ');
    const own = plain.toLowerCase().split(/[^\p{L}\p{N}]+/u);
    const note = notes[emoji] ?? notes[emoji.replaceAll('\uFE0F', '')];
    const extra = (note?.default ?? []).flatMap((text) => text.toLowerCase().split(/[\s:|]+/));
    const search = [...new Set(extra)].filter((word) => word && !own.some((part) => part.startsWith(word)));
    const cells = [quoted(emoji), quoted(plain[0].toUpperCase() + plain.slice(1)), quoted(search.join(' '))];
    const toned = dyed(emoji) !== emoji && all.has(dyed(emoji));

    if (toned || version >= known) {
        cells.push(String(toned));
    }

    if (version >= known) {
        cells.push(String(version));
    }

    return `        [${cells.join(', ')}],`;
}

const untoned = rows.filter(({ emoji }) => !/[\u{1F3FB}-\u{1F3FF}]/u.test(emoji));
const parts = Object.values(kinds).map((kind) => `    ${kind}: [\n${untoned.filter((row) => row.kind === kind).map(rowOf).join('\n')}\n    ],`);
const notice = license.trim().split('\n').map((line) => ` * ${line}`.trimEnd()).join('\n');

const file = `/**
 * Every emoji with its name and the words that find it. Made by a script from the lists of Unicode, so do not edit it by hand.
 *
${notice}
 */
import type { XEmojiKind, XEmojiRow } from './types';

/** The emoji, its name, more words to search for, whether it comes in skin tones, and the version of Emoji that brought it when that is recent. */
export const emojiByKind: Record<XEmojiKind, XEmojiRow[]> = {
${parts.join('\n')}
};
`;

writeFileSync(fileURLToPath(new URL('../registry/x/emoji-picker/emoji.ts', import.meta.url)), file);
console.log(`${untoned.length} emoji.`);
