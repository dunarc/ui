export const menuItemClass =
    'relative z-1 flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-0.25rem)] px-3 py-1.5 text-left text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted [[data-highlight]_&]:data-highlighted:bg-transparent [&>svg]:size-4 [&>svg]:shrink-0';

/** The gliding highlight turns red under a delete item. */
export const menuHighlightTone = (item: HTMLElement): string | undefined => (item.hasAttribute('data-danger') ? 'bg-destructive-ink/10' : undefined);
