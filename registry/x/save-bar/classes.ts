import { cn } from '@/components/x/lib/utils';

/** The floating bar is dark on a light page, and the card colour in dark mode. */
export const xSaveBarPanel = cn(
    'pointer-events-auto w-full max-w-3xl rounded-xl bg-foreground py-2 pr-2 pl-4 text-background shadow-menu',
    'dark:border dark:border-border-strong dark:bg-card dark:text-foreground',
);

/** Discard on the dark bar takes the page colour for its text. */
export const xSaveBarQuiet = cn(
    'text-background/80 hover:bg-background/15 hover:text-background focus-visible:outline-background',
    'dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground dark:focus-visible:outline-ring',
);

/** Save on the dark bar is the light one, so it reads whatever the primary colour is. */
export const xSaveBarSave = cn(
    'border-transparent bg-background text-foreground hover:bg-background/85 focus-visible:outline-background',
    'dark:bg-foreground dark:text-background dark:hover:bg-foreground/85 dark:focus-visible:outline-ring',
);
