type Place = { accepts: RegExp; upper?: boolean };

export type Mask = { /** A place to type, or a fixed character. */ parts: (Place | string)[]; places: number; /** Places before the `?`. */ required: number };

const places: Record<string, Place> = {
    9: { accepts: /\d/ },
    a: { accepts: /[a-z]/i },
    A: { accepts: /[a-z]/i, upper: true },
    '*': { accepts: /[a-z\d]/i },
};

export function parseMask(mask: string): Mask {
    const parts: Mask['parts'] = [];
    let count = 0;
    let required: number | undefined;

    // A backslash makes the next character a fixed one.
    for (const [match] of mask.matchAll(/\\.|./gsu)) {
        if (match === '?') {
            required ??= count;
        } else if (Object.hasOwn(places, match)) {
            parts.push(places[match]!);
            count += 1;
        } else {
            parts.push(match.length > 1 && match.startsWith('\\') ? match.slice(1) : match);
        }
    }

    return { parts, places: count, required: required ?? count };
}

export type Masked = { text: string; /** Only what was typed, without the fixed characters. */ raw: string; complete: boolean; /** Where each typed character ends in the text. */ ends: number[] };

/** Fits text into the mask. Characters that do not fit are dropped, and fixed ones appear once something follows them. */
export function applyMask(typed: string, { parts, places, required }: Mask, isRaw = false): Masked {
    const characters = [...typed];
    const ends: number[] = [];
    let text = '';
    let raw = '';
    let fixed = '';

    for (const part of parts) {
        if (typeof part === 'string') {
            fixed += part;

            if (!isRaw && characters[0] === part) {
                characters.shift();
                text += fixed;
                fixed = '';
            }

            continue;
        }

        while (characters.length > 0 && !part.accepts.test(characters[0]!)) {
            characters.shift();
        }

        if (characters.length === 0) {
            break;
        }

        const character = characters.shift()!;

        raw += part.upper ? character.toUpperCase() : character;
        text += fixed + raw.at(-1);
        fixed = '';
        ends.push(text.length);
    }

    return { text: raw.length === places ? text + fixed : text, raw, complete: raw.length >= required && raw !== '', ends };
}
