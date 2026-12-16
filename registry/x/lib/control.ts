/** Flat outline shared by every form control: no shadow, and focus changes the border colour only. */
export const controlClass =
    'border border-field-border bg-field text-foreground transition-colors hover:border-border-strong focus-visible:border-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive';

/** Single-line control. 16px text on phones stops iOS zooming in on focus. */
export const inputClass = `h-control w-full min-w-0 rounded-lg px-control-x text-base placeholder:text-muted-foreground md:text-sm ${controlClass}`;

/** Looks like one control around several parts. Mark the main part with data-control. */
export const groupClass =
    'relative flex min-h-control w-full min-w-0 rounded-lg border border-field-border bg-field text-base text-foreground transition-colors hover:border-border-strong has-[[data-control]:focus-visible]:border-ring has-[[data-control]:disabled]:opacity-50 has-[[aria-invalid=true]]:border-destructive md:text-sm';

/** Borderless input inside a group. */
export const bareInputClass =
    'min-w-0 flex-1 rounded-[inherit] bg-transparent px-control-x outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed';

/** Keyboard focus for small parts that have no border to change. */
export const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** A row in a menu of links or sections, such as the side menu or the settings menu. Each menu adds its height, padding and how the current row looks. */
export const navRowClass = `flex w-full items-center rounded-lg text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${focusClass} focus-visible:-outline-offset-2`;

/** For a rounded box around a part that scrolls. Mark that part with data-scroll, and the ring follows the corners of the box. */
export const scrollFocusClass = 'has-[>[data-scroll]:focus-visible]:outline-2 has-[>[data-scroll]:focus-visible]:-outline-offset-1 has-[>[data-scroll]:focus-visible]:outline-ring';

/** Floating panel. The only surface with a shadow. */
export const menuClass =
    'z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-menu outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in motion-reduce:animate-none';
