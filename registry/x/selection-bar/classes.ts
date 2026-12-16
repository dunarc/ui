import { cn } from '@/components/x/lib/utils';

/** The bar is dark on a light page, so its buttons take the page colour for their text. */
export const xSelectionBarButton = cn(
    'text-background/80 hover:bg-background/15 hover:text-background focus-visible:outline-background',
    'dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground dark:focus-visible:outline-ring',
);

/** A red that reads on the dark bar, and on the card colour in dark mode. */
export const xSelectionBarDanger = cn(
    'text-[color-mix(in_oklab,var(--destructive)_55%,white)] hover:bg-destructive/25 hover:text-[color-mix(in_oklab,var(--destructive)_40%,white)]',
    'dark:text-destructive-ink dark:hover:bg-destructive-ink/10 dark:hover:text-destructive-ink',
);
