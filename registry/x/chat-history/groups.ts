import type { XChatHistoryItem, XChatHistoryLabels } from './types';

export interface XChatHistoryGroup {
    title: string;
    chats: XChatHistoryItem[];
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

function titleOf(at: Date, now: Date, words: XChatHistoryLabels): string {
    // Rounded, as a day is an hour longer or shorter when the clocks change.
    const days = Math.round((startOfDay(now) - startOfDay(at)) / 86_400_000);

    if (Number.isNaN(days)) {
        return '';
    }

    if (days < 2) {
        return days < 1 ? words.today : words.yesterday;
    }

    if (days < 38) {
        return days < 9 ? words.week : words.month;
    }

    return new Intl.DateTimeFormat(undefined, { month: 'long', ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) }).format(at);
}

/** Pinned chats first, then the others by how long ago something was said. Without `now` they are in order, with no titles. */
export function groupChats(chats: XChatHistoryItem[], words: XChatHistoryLabels, now?: Date): XChatHistoryGroup[] {
    const groups: XChatHistoryGroup[] = [];
    const sorted = [...chats].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false) || new Date(b.at).getTime() - new Date(a.at).getTime());

    for (const chat of sorted) {
        const title = chat.pinned ? words.pinned : now ? titleOf(new Date(chat.at), now, words) : '';
        const group = groups.at(-1);

        if (group?.title === title) {
            group.chats.push(chat);
        } else {
            groups.push({ title, chats: [chat] });
        }
    }

    return groups;
}

export interface XChatHistoryPiece {
    text: string;
    found: boolean;
}

/** The text in pieces, with the words that were searched for marked. */
export function markFound(text: string, search: string): XChatHistoryPiece[] {
    const pieces: XChatHistoryPiece[] = [];
    const small = text.toLowerCase();
    const wanted = search.trim().toLowerCase();
    let from = 0;

    // Lower case can change the length of a few letters, and then the places no longer match.
    for (let at = wanted && small.length === text.length ? small.indexOf(wanted) : -1; at >= 0; at = small.indexOf(wanted, from)) {
        pieces.push({ text: text.slice(from, at), found: false }, { text: text.slice(at, at + wanted.length), found: true });
        from = at + wanted.length;
    }

    return [...pieces, { text: text.slice(from), found: false }].filter((piece) => piece.text);
}

/** A short piece of the text around the first place the words are found. */
export function excerptOf(text: string, search: string): string {
    const at = text.toLowerCase().indexOf(search.trim().toLowerCase());

    if (at < 0) {
        return '';
    }

    const from = at < 24 ? 0 : text.indexOf(' ', at - 20) + 1 || at;

    return `${from > 0 ? '…' : ''}${text.slice(Math.min(from, at), at + 90)}`;
}
