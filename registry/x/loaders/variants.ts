export const xLoaderVariants = ['dots', 'ring', 'spokes', 'bars', 'pulse', 'bounce'] as const;

export type XLoaderVariant = (typeof xLoaderVariants)[number];

export type XLoaderSize = 'sm' | 'md' | 'lg';
