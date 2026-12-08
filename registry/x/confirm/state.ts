import type { Component } from 'vue';
import { createConfirm } from '@/components/x/lib/confirm';

export type XConfirmPosition = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export type XConfirmOptions = {
    title: string;
    description?: string;
    /** Shown above the title, in the colour of `severity`. */
    icon?: Component;
    confirmLabel?: string;
    cancelLabel?: string;
    severity?: 'danger' | 'primary';
    /** Where it opens on the screen. */
    position?: XConfirmPosition;
    /** The button that Enter presses at first. A field gets the focus before it. */
    defaultFocus?: 'cancel' | 'confirm';
    /** Only the two buttons close it, not Esc or a click outside. */
    persistent?: boolean;
    /** Must be typed before confirming, such as the customer's name. */
    confirmPhrase?: string;
    reasonRequired?: boolean;
    reasonLabel?: string;
    reasonPlaceholder?: string;
    checkboxLabel?: string;
    checkboxDefault?: boolean;
};

export type XConfirmAnswer = { reason: string; checkbox: boolean };

export type XConfirmRequest = XConfirmOptions & {
    /** Runs while the dialog shows a spinner. If it throws, the dialog stays open. */
    onConfirm?: (answer: XConfirmAnswer) => unknown;
};

const { require, useHost } = createConfirm<XConfirmRequest, XConfirmAnswer>();

export { useHost };

/** `require` resolves to true when confirmed, and to false when cancelled. */
export function useXConfirm(): { require: typeof require } {
    return { require };
}
