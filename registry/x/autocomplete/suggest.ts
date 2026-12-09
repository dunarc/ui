import type { XOption } from '@/components/x/combobox';

/** Plain strings become options whose value and label are the same. */
export function toOptions(options: (string | XOption)[]): XOption[] {
    return options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option));
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Splits a label into the parts that match each typed word, so they can be bold. */
export function highlightParts(label: string, query: string): { text: string; match: boolean }[] {
    const words = fold(query).trim().split(/\s+/).filter(Boolean);
    const folded = fold(label);
    const marked = Array.from({ length: label.length }, () => false);

    // Folding can change the length of a label with accents, so only mark it when the two still line up.
    if (folded.length === label.length) {
        for (const word of words) {
            for (let at = folded.indexOf(word); at !== -1; at = folded.indexOf(word, at + word.length)) {
                marked.fill(true, at, at + word.length);
            }
        }
    }

    const parts: { text: string; match: boolean }[] = [];

    [...label].forEach((letter, index) => {
        const match = marked[index] ?? false;
        const last = parts.at(-1);

        if (last && last.match === match) {
            last.text += letter;
        } else {
            parts.push({ text: letter, match });
        }
    });

    return parts;
}

/** The rest of the first option that starts with the text, keeping the case that was typed. */
export function completionFor(text: string, options: XOption[]): string {
    if (text === '') {
        return '';
    }

    const lower = text.toLowerCase();
    const found = options.find((option) => option.label.toLowerCase().startsWith(lower) && option.label.length > text.length);

    return found ? found.label.slice(text.length) : '';
}
