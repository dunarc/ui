import type { XPasswordRules } from './rules';

// Characters that look alike, such as 0 and O or 1, l and I, are left out, as password managers do.
const lower = 'abcdefghijkmnpqrstuvwxyz';
const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const digits = '23456789';
const symbols = '!@#$%&*?-_';
const all = lower + upper + digits + symbols;

/** A random whole number below `below`, with no bias towards small numbers. */
function random(below: number): number {
    const limit = Math.floor(0x1_0000_0000 / below) * below;
    const values = new Uint32Array(1);

    do {
        globalThis.crypto.getRandomValues(values);
    } while (values[0]! >= limit);

    return values[0]! % below;
}

const pick = (characters: string): string => characters[random(characters.length)]!;

/**
 * A random password like the ones password managers suggest, such as "kX7#mPq2-vLr9Tn4".
 * It is 16 characters, or the minimum when that is longer, and never more than the maximum.
 * It always has a lower case letter, a capital, a number and a symbol.
 */
export function generatePassword(rules: XPasswordRules = {}): string {
    const length = Math.min(Math.max(rules.min ?? 0, 16), rules.max ?? Infinity);
    const characters = [pick(lower), pick(upper), pick(digits), pick(symbols)];

    while (characters.length < length) {
        characters.push(pick(all));
    }

    // Shuffled, so the required characters are not always at the start.
    for (let index = characters.length - 1; index > 0; index--) {
        const other = random(index + 1);

        [characters[index], characters[other]] = [characters[other]!, characters[index]!];
    }

    return characters.slice(0, length).join('');
}
