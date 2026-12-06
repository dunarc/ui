export type XOptionValue = string | number;

export type XOption = {
    value: XOptionValue;
    label: string;
    description?: string;
    /** Options with the same group are listed under its heading. */
    group?: string;
    disabled?: boolean;
    /** Extra words that search should match. */
    keywords?: string;
    /** Picture address, used by XUserSelect. */
    image?: string | null;
};
