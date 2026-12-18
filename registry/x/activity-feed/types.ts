import type { Component } from 'vue';
import type { XTone } from '@/components/x/lib/tone';

/** A file shared in a comment, already uploaded. */
export type XActivityFile = {
    name: string;
    /** Opens or downloads the file. */
    href: string;
    /** Shown after the name, such as `4.2 MB`. */
    size?: string;
};

/** One thing that happened, such as a change or a comment. */
export type XActivity = {
    id: string | number;
    /** Who did it. Leave it out for things the app did, and give an icon. */
    actor?: { name: string; src?: string | null } | null;
    /** What they did, after their name, such as `moved the project to **Review**`. Text between two stars is bold. Defaults to "commented" for a comment. */
    action?: string;
    /** When, as a date and time from the backend, such as `2026-12-16T09:30:00Z`. */
    at: string | number | Date;
    /** A comment, with mentions saved as `@[Name](id)`. */
    comment?: string | null;
    /** Files shared with the comment. */
    files?: XActivityFile[];
    /** Says "edited" beside the time. */
    edited?: boolean;
    /** Shown in place of the person's picture, such as for things the app did. */
    icon?: Component;
    /** The colour of the icon. */
    tone?: XTone;
    /** The person reading did it: "(you)" follows their name. */
    you?: boolean;
    /** A short label after the sentence, such as "Mentions you". */
    badge?: string;
    /** Tints the line, such as for a mention of the person reading. */
    highlight?: boolean;
    /** Where it happened, such as a project, shown before the time in the compact variant. */
    context?: { label: string; href?: string; color?: string };
};
