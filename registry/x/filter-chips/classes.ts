import { cn } from '@/components/x/lib/utils';

/** A tint of the primary colour, so a filter that is on stands out from the buttons around it. */
export const xFilterChip = cn(
    '[--x-filter-chip-bg:color-mix(in_oklab,var(--primary)_7%,var(--background))] [--x-filter-chip-line:color-mix(in_oklab,var(--primary)_22%,var(--border))]',
    'inline-flex h-9 max-w-full items-stretch overflow-hidden rounded-lg border border-(--x-filter-chip-line) bg-(--x-filter-chip-bg) text-sm text-foreground',
);

/** Each part of the chip: the name, "is", the value and the remove button. */
export const xFilterChipPart = 'flex shrink-0 items-center px-2.5 whitespace-nowrap';

export const xFilterChipLine = 'border-l border-(--x-filter-chip-line)';

/** "Filter", dashed until it is used. */
export const xFilterChipsAdd = cn(
    'x-press inline-flex h-9 items-center gap-2 rounded-lg border border-dashed border-border-strong px-3 text-sm text-muted-foreground transition-colors',
    'hover:border-solid hover:bg-muted hover:text-foreground aria-expanded:border-solid aria-expanded:bg-muted aria-expanded:text-foreground',
);
