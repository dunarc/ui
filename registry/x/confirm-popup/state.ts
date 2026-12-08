import type { Component } from 'vue';
import { createConfirm } from '@/components/x/lib/confirm';

export type XConfirmPopupOptions = {
    title: string;
    description?: string;
    /** Shown beside the text, in the colour of `severity`. */
    icon?: Component;
    confirmLabel?: string;
    cancelLabel?: string;
    severity?: 'danger' | 'primary';
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    /** The button that Enter presses at first. */
    defaultFocus?: 'cancel' | 'confirm';
};

export type XConfirmPopupRequest = XConfirmPopupOptions & {
    /** Where it opens: the click event, or an element. */
    target: Event | Element;
    /** Runs while the button shows a spinner. If it throws, the popup stays open. */
    onConfirm?: () => unknown;
};

type Shown = Omit<XConfirmPopupRequest, 'target'> & { element: HTMLElement };

const { require: ask, useHost } = createConfirm<Shown>();

export { useHost };

/** Resolves to true when confirmed, and to false when cancelled. */
function require({ target, ...request }: XConfirmPopupRequest): Promise<boolean> {
    // Read now, because the browser clears `currentTarget` after the click.
    const element = target instanceof Event ? (target.currentTarget ?? target.target) : target;

    return ask({ ...request, element: element as HTMLElement });
}

export function useXConfirmPopup(): { require: typeof require } {
    return { require };
}
