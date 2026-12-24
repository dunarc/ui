<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { XLoader } from '@/components/x/loaders';
import { useXToast } from '@/components/x/toast';
// @kit billing:lemon
import { openLemon, type LemonOverlay } from './lemon';
// @end
// @kit billing:paddle
import { openPaddle, type PaddleOverlay } from './paddle';
// @end

/*
 * Opens the payment provider's overlay when the server asks for it, as Checkout's Continue to payment does. The
 * server sends it as flash data from app/Billing/PaymentStep.php. A note says what the page waits for, and once
 * the payment is taken the page goes on to where it says.
 */
type Payment = {
    provider: string;
    waiting: string;
    done: string;
    settings: unknown;
};

/** Each provider's script: it opens the overlay, calls wait() when the note should show, and says if it was paid. */
const providers: Record<
    string,
    (settings: unknown, wait: () => void) => Promise<boolean>
> = {
    // @kit billing:lemon
    lemon: (settings, wait) => openLemon(settings as LemonOverlay, wait),
    // @end
    // @kit billing:paddle
    paddle: (settings, wait) => openPaddle(settings as PaddleOverlay, wait),
    // @end
};

const toast = useXToast();

const waiting = ref<string | null>(null);

// A teleport is not drawn on the server, and the browser's first pass has to match what the server drew. The note
// only shows once a provider's overlay is waiting, which is after the page is up.
const ready = ref(false);

onMounted(() => (ready.value = true));

async function open(payment: Payment): Promise<void> {
    const provider = providers[payment.provider];

    if (!provider) {
        return;
    }

    try {
        const paid = await provider(
            payment.settings,
            () => (waiting.value = payment.waiting),
        );

        if (!paid) {
            waiting.value = null;

            return;
        }

        router.visit(payment.done, { onFinish: () => (waiting.value = null) });
    } catch {
        waiting.value = null;
        toast.error('The checkout did not open. Try again in a moment.');
    }
}

const stop = router.on('flash', (event) => {
    const payment = event.detail.flash.payment as Payment | undefined;

    if (payment) {
        void open(payment);
    }
});

onBeforeUnmount(stop);
</script>

<template>
    <Teleport v-if="ready" to="body">
        <div
            v-if="waiting"
            class="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4"
        >
            <div
                role="status"
                class="inline-flex h-10 items-center gap-2.5 rounded-full bg-card pe-4 ps-3 text-[0.8125rem] shadow-menu"
            >
                <XLoader size="sm" />
                {{ waiting }}
            </div>
        </div>
    </Teleport>
</template>
