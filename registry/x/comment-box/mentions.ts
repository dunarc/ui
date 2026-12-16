/** Someone who can be mentioned. */
export type XMentionPerson = {
    id: string | number;
    name: string;
    src?: string | null;
    /** A second line in the list, such as a role or an email. */
    description?: string | null;
};

/** A part of a comment: plain text, or a mention. */
export type XMentionPart = { text: string; mention?: undefined } | { text: string; mention: { id: string | number; name: string } };

/** What the comment box sends. */
export type XCommentSubmit = {
    /** The comment, with each mention saved as `@[Name](id)`. */
    text: string;
    /** The ids of the people mentioned, once each, to notify them. */
    mentions: (string | number)[];
    files: File[];
};

const MARKUP = /@\[([^\]\n]+)\]\(([^)\n]+)\)/g;

/** The mentions saved in a comment, once each. */
export function mentionIds(markup: string): string[] {
    return [...new Set([...markup.matchAll(MARKUP)].map((match) => match[2]!))];
}

/** Splits a saved comment into plain text and mentions, to show it. */
export function mentionParts(markup: string): XMentionPart[] {
    const parts: XMentionPart[] = [];
    let last = 0;

    for (const match of markup.matchAll(MARKUP)) {
        if (match.index > last) {
            parts.push({ text: markup.slice(last, match.index) });
        }

        parts.push({ text: `@${match[1]}`, mention: { id: match[2]!, name: match[1]! } });
        last = match.index + match[0].length;
    }

    if (last < markup.length) {
        parts.push({ text: markup.slice(last) });
    }

    return parts;
}

/** A saved comment as people read it, with `@Name` for each mention, such as for an email. */
export function mentionPlainText(markup: string): string {
    return markup.replace(MARKUP, '@$1');
}

/** Reads a saved comment into the text shown in the box and the people it mentions. */
export function readMentions(markup: string): { text: string; people: { id: string | number; name: string }[] } {
    const people = new Map<string, { id: string | number; name: string }>();

    for (const part of mentionParts(markup)) {
        if (part.mention) {
            people.set(part.mention.name, part.mention);
        }
    }

    return { text: mentionPlainText(markup), people: [...people.values()] };
}

const isWordCharacter = (character: string | undefined) => character !== undefined && /[\p{L}\p{N}_]/u.test(character);

/** Finds each `@Name` of a chosen person in the text in the box. A name that was edited is plain text again. */
export function splitMentions(text: string, people: { id: string | number; name: string }[]): XMentionPart[] {
    const byLength = [...people].sort((a, b) => b.name.length - a.name.length);
    const parts: XMentionPart[] = [];
    let last = 0;
    let at = text.indexOf('@');

    while (at !== -1) {
        const person = byLength.find((each) => text.startsWith(each.name, at + 1) && !isWordCharacter(text[at + 1 + each.name.length]));

        if (person && !isWordCharacter(text[at - 1])) {
            if (at > last) {
                parts.push({ text: text.slice(last, at) });
            }

            parts.push({ text: `@${person.name}`, mention: { id: person.id, name: person.name } });
            last = at + 1 + person.name.length;
            at = text.indexOf('@', last);
        } else {
            at = text.indexOf('@', at + 1);
        }
    }

    if (last < text.length) {
        parts.push({ text: text.slice(last) });
    }

    return parts;
}

/** The text in the box, saved with `@[Name](id)` for each mention. */
export function writeMentions(parts: XMentionPart[]): string {
    return parts.map((part) => (part.mention ? `@[${part.mention.name}](${part.mention.id})` : part.text)).join('');
}

/** The `@` being typed just before the caret, and the name after it so far. One space is allowed, for a surname. */
export function mentionQuery(text: string, caret: number): { start: number; query: string } | null {
    const match = /(?:^|[\s([{"'])@([^\s@]{0,40}(?: [^\s@]{0,40})?)$/u.exec(text.slice(0, caret));

    if (!match) {
        return null;
    }

    return { start: caret - match[1]!.length - 1, query: match[1]! };
}

/** People whose name, or any word of it, starts with what was typed. */
export function matchPeople<Person extends XMentionPerson>(people: Person[], query: string, limit = 8): Person[] {
    const typed = query.trim().toLowerCase();

    if (!typed) {
        return people.slice(0, limit);
    }

    const scored = people
        .map((person) => {
            const name = person.name.toLowerCase();
            const score = name.startsWith(typed) ? 0 : name.split(/\s+/).some((word) => word.startsWith(typed)) ? 1 : name.includes(typed) && typed.includes(' ') ? 2 : -1;

            return { person, score };
        })
        .filter((each) => each.score !== -1);

    return scored
        .sort((a, b) => a.score - b.score)
        .slice(0, limit)
        .map((each) => each.person);
}
