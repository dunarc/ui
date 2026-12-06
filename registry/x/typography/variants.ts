export const typeSizes = {
    display: 'text-4xl font-semibold tracking-tight md:text-5xl',
    h1: 'text-2xl font-semibold tracking-tight md:text-3xl',
    h2: 'text-xl font-semibold',
    h3: 'text-lg font-semibold',
    subheading: 'text-base font-medium',
    body: 'text-sm',
    'body-sm': 'text-xs',
    label: 'text-sm font-medium',
    caption: 'text-xs',
} as const;

/** The default colour is inherited, so text follows the surface it sits on. */
export const typeTones = {
    default: '',
    muted: 'text-muted-foreground',
    primary: 'text-primary-ink',
    destructive: 'text-destructive-ink',
} as const;

export const typeWeights = { regular: 'font-normal', medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold' } as const;

export const typeTags: Record<XTypeSize, string> = {
    display: 'h1',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    subheading: 'h3',
    body: 'p',
    'body-sm': 'p',
    label: 'span',
    caption: 'span',
};

export type XTypeSize = keyof typeof typeSizes;
export type XTypeTone = keyof typeof typeTones;
export type XTypeWeight = keyof typeof typeWeights;

export type XTypeProps = {
    size?: XTypeSize;
    tone?: XTypeTone;
    weight?: XTypeWeight;
    /** The HTML element, when the size's own one is wrong for the page outline. */
    as?: string;
};
