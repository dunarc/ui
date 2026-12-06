export type XAddress = {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    /** Two-letter code. */
    country?: string | null;
};

export type XAddressLabels = { line1: string; line2: string; city: string; state: string; postal_code: string };
