/** Flat outline shared by every form control: no shadow, and focus changes the border colour only. */
export const controlClass =
    'border border-input bg-card text-foreground transition-colors hover:border-border-strong focus-visible:border-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive';

/** Single-line control. 16px text on phones stops iOS zooming in on focus. */
export const inputClass = `h-control w-full min-w-0 rounded-lg px-control-x text-base placeholder:text-muted-foreground md:text-sm ${controlClass}`;
