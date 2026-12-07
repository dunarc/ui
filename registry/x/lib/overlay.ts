/** Dark layer behind dialogs, drawers and bottom sheets. */
export const backdropClass = 'fixed inset-0 z-50 bg-black/60 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none';

/** Stops a click outside from closing the panel when it is persistent, or when the click was on a toast. */
export function guardClose(event: Event, persistent?: boolean): void {
    const target = event instanceof CustomEvent ? (event.detail?.originalEvent?.target as Element | null) : null;

    if (persistent || target?.closest?.('.x-toaster')) {
        event.preventDefault();
    }
}
