export interface XDiffPiece {
    type: 'same' | 'removed' | 'added';
    text: string;
}

/** Words and the spaces between them, so a change never splits a word. */
const tokensOf = (text: string) => text.split(/(\s+)/).filter(Boolean);

function push(pieces: XDiffPiece[], type: XDiffPiece['type'], text: string): void {
    const last = pieces.at(-1);

    if (last?.type === type) {
        last.text += text;
    } else {
        pieces.push({ type, text });
    }
}

/** What changed between two texts, word by word. */
export function diffWords(before: string, after: string): XDiffPiece[] {
    const a = tokensOf(before);
    const b = tokensOf(after);

    // Very long texts are shown as replaced, so the page never stalls on them.
    if (a.length * b.length > 1_000_000) {
        return [...(before ? [{ type: 'removed' as const, text: before }] : []), ...(after ? [{ type: 'added' as const, text: after }] : [])];
    }

    // The longest run of words both texts share, counted from the end.
    const common = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));

    for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
            common[i]![j] = a[i] === b[j] ? common[i + 1]![j + 1]! + 1 : Math.max(common[i + 1]![j]!, common[i]![j + 1]!);
        }
    }

    const pieces: XDiffPiece[] = [];
    let i = 0;
    let j = 0;

    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            push(pieces, 'same', a[i++]!);
            j++;
        } else if (common[i + 1]![j]! >= common[i]![j + 1]!) {
            push(pieces, 'removed', a[i++]!);
        } else {
            push(pieces, 'added', b[j++]!);
        }
    }

    a.slice(i).forEach((token) => push(pieces, 'removed', token));
    b.slice(j).forEach((token) => push(pieces, 'added', token));

    return readable(pieces, before, after);
}

/**
 * Word by word, a rewrite reads as "wePhone fixrepairs". So changes next to each other become one
 * change, old words first, and a text that kept few of its words is shown as old, then new.
 */
function readable(pieces: XDiffPiece[], before: string, after: string): XDiffPiece[] {
    const kept = pieces.filter((piece) => piece.type === 'same').reduce((count, piece) => count + tokensOf(piece.text.trim()).filter((token) => token.trim()).length, 0);
    const words = Math.max(tokensOf(before).filter((token) => token.trim()).length, tokensOf(after).filter((token) => token.trim()).length);

    if (words > 0 && kept / words < 0.4) {
        return [...(before ? [{ type: 'removed' as const, text: before }] : []), ...(before && after ? [{ type: 'same' as const, text: ' ' }] : []), ...(after ? [{ type: 'added' as const, text: after }] : [])];
    }

    const result: XDiffPiece[] = [];
    let removed = '';
    let added = '';

    const flush = () => {
        const gap = removed && added ? ' ' : '';
        const tail = (removed || added).match(/\s*$/)?.[0] ?? '';

        if (removed) {
            push(result, 'removed', removed.trimEnd());
        }

        if (gap) {
            push(result, 'same', gap);
        }

        if (added) {
            push(result, 'added', added.trimEnd());
        }

        if (tail && (removed || added)) {
            push(result, 'same', tail);
        }

        removed = added = '';
    };

    pieces.forEach((piece, index) => {
        const between = piece.type === 'same' && !piece.text.trim() && pieces[index - 1] && pieces[index + 1] && pieces[index - 1]!.type !== 'same' && pieces[index + 1]!.type !== 'same';

        if (piece.type === 'removed') {
            removed += piece.text;
        } else if (piece.type === 'added') {
            added += piece.text;
        } else if (between) {
            // A space between two changes belongs to both.
            removed += piece.text;
            added += piece.text;
        } else {
            flush();
            push(result, 'same', piece.text);
        }
    });

    flush();

    return result;
}
