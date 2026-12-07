import { xConfig } from '@/components/x/config';

/** Layer behind dialogs, drawers and bottom sheets. Lighter when it blurs, so the blur shows. */
export const backdropLook: string = xConfig.backdrop.blur ? 'bg-black/40 backdrop-blur-sm' : 'bg-black/60';

export const backdropClass = `fixed inset-0 z-50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none ${backdropLook}`;

/** Stops a click outside from closing the panel when it is persistent, or when the click was on a toast. */
export function guardClose(event: Event, persistent?: boolean): void {
    const target = event instanceof CustomEvent ? (event.detail?.originalEvent?.target as Element | null) : null;

    if (persistent || target?.closest?.('.x-toaster')) {
        event.preventDefault();
    }
}
