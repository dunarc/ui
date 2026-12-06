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
