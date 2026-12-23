/** What the server sends to open Lemon Squeezy's overlay: see lemonOverlay() in app/Billing/Concerns/Billable.php. */
export type LemonOverlay = {
    url: string;
};

type LemonEvent = {
    event: string;
};

/** The part of Lemon.js the kit uses. Lemon Squeezy serves it from its own site only, without types. */
type LemonSqueezy = {
    Setup(options: { eventHandler: (event: LemonEvent) => void }): void;
    Url: {
        Open(url: string): void;
        Close(): void;
    };
};

declare global {
    interface Window {
        createLemonSqueezy?: () => void;
        LemonSqueezy?: LemonSqueezy;
    }
}

let loading: Promise<LemonSqueezy> | null = null;
let onEvent: ((event: LemonEvent) => void) | null = null;

function load(): Promise<LemonSqueezy> {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');

        script.src = 'https://app.lemonsqueezy.com/js/lemon.js';
        script.onload = () => {
            window.createLemonSqueezy?.();

            const lemon = window.LemonSqueezy;

            if (!lemon) {
                reject(new Error('Lemon.js did not start.'));

                return;
            }

            lemon.Setup({ eventHandler: (event) => onEvent?.(event) });
            resolve(lemon);
        };
        script.onerror = () => reject(new Error('Lemon.js did not load.'));
        document.head.append(script);
    });
}

/**
 * Opens Lemon Squeezy's checkout, or its card form, over the page. Lemon.js comes from Lemon Squeezy the first
 * time. It says when a payment or a card goes through, and when the card form closes, but not when the checkout
 * is closed, so wait() is called once it is paid rather than while it is open. Resolves true once paid.
 */
export async function openLemon(
    overlay: LemonOverlay,
    wait: () => void,
): Promise<boolean> {
    loading ??= load().catch((error: unknown) => {
        loading = null;
        throw error;
    });

    const lemon = await loading;

    return new Promise((resolve) => {
        onEvent = ({ event }) => {
            if (
                event === 'Checkout.Success' ||
                event === 'PaymentMethodUpdate.Updated'
            ) {
                wait();
                lemon.Url.Close();
                resolve(true);
            } else if (event === 'PaymentMethodUpdate.Closed') {
                resolve(false);
            }
        };

        lemon.Url.Open(overlay.url);
    });
}
