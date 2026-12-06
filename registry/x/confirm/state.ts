import { ref } from 'vue';

export type XConfirmOptions = {
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    severity?: 'danger' | 'primary';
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

type Pending = XConfirmRequest & { resolve: (confirmed: boolean) => void };

/** The question on screen. XConfirmHost shows it. */
export const pending = ref<Pending>();

/** Resolves to true when confirmed, and to false when cancelled. */
function require(request: XConfirmRequest): Promise<boolean> {
    pending.value?.resolve(false);

    return new Promise((resolve) => {
        pending.value = { ...request, resolve };
    });
}

export function useXConfirm(): { require: typeof require } {
    return { require };
}
