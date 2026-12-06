import type { XOption } from './types';

function normalise(text: string): string {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Every word must match. An exact value, then a matching start, come first. */
export function searchOptions<T extends XOption>(options: T[], query: string): T[] {
    const needle = normalise(query);

    if (needle === '') {
        return options;
    }

    const words = needle.split(/\s+/);

    function rank(option: T): number {
        if (normalise(String(option.value)) === needle) {
            return 0;
        }

        return normalise(option.label).startsWith(needle) ? 1 : 2;
    }

    return options
        .filter((option) => {
            const text = normalise([option.label, option.value, option.description, option.keywords].join(' '));

            return words.every((word) => text.includes(word));
        })
        .sort((left, right) => rank(left) - rank(right));
}
