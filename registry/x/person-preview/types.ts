import type { Component } from 'vue';

export type XPerson = {
    name: string;
    src?: string | null;
    role?: string | null;
    department?: string | null;
    email?: string | null;
    /** Text, or what people read with what is copied and dialled. */
    phone?: string | { formatted: string; e164: string } | null;
    presence?: 'online' | 'away' | 'busy' | 'offline' | null;
};

/** One more line in the card, under the built-in ones. */
export type XPersonDetail = {
    /** A Lucide icon or any component. */
    icon?: Component;
    text: string;
    /** Makes the text a link, such as a map or a profile elsewhere. */
    href?: string;
};
