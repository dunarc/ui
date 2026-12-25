import {
    CheckoutEventNames,
    initializePaddle,
    type CheckoutOpenOptions,
    type Paddle,
    type PaddleEventData,
} from '@paddle/paddle-js';

/** What the server sends to open Paddle's overlay: see paddleSettings() in app/Billing/Concerns/Billable.php. */
export type PaddleOverlay = {
    token: string;
    sandbox: boolean;
    checkout: CheckoutOpenOptions;
};

let loading: Promise<Paddle | undefined> | null = null;
let onEvent: ((event: PaddleEventData) => void) | null = null;

/**
 * Opens Paddle's checkout over the page, and calls wait() at once, so the page says what it waits for under the
 * overlay. Paddle.js comes from Paddle the first time, so pages that never pay never load it. Resolves true once
 * Paddle takes the payment, or false when the overlay is closed first.
 */
export async function openPaddle(
    overlay: PaddleOverlay,
    wait: () => void,
): Promise<boolean> {
    loading ??= initializePaddle({
        token: overlay.token,
        environment: overlay.sandbox ? 'sandbox' : 'production',
        eventCallback: (event) => onEvent?.(event),
    });

    const paddle = await loading;

    if (!paddle) {
        loading = null;
        throw new Error('Paddle.js did not load.');
    }

    return new Promise((resolve) => {
        onEvent = (event) => {
            if (event.name === CheckoutEventNames.CHECKOUT_COMPLETED) {
                // Said first: Paddle.js keeps whatever its event callback throws to itself, so a close() that
                // fails must not stop the page from going on.
                resolve(true);

                try {
                    paddle.Checkout.close();
                } catch {
                    // Paddle is closing its own overlay already.
                }
            } else if (event.name === CheckoutEventNames.CHECKOUT_CLOSED) {
                resolve(false);
            }
        };

        paddle.Checkout.open(overlay.checkout);
        wait();
    });
}
