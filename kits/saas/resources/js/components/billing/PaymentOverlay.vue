<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { onBeforeUnmount, ref } from 'vue';
import { XLoader } from '@/components/x/loaders';
import { useXToast } from '@/components/x/toast';
import { openPaddle, type PaddleOverlay } from './paddle';

/*
 * Opens the payment provider's overlay when the server asks for it, as Checkout's Continue to payment does. The
 * server sends it as flash data from app/Billing/PaymentStep.php. Under the overlay a note says what the page
 * waits for, and once the payment is taken the page goes on to where it says.
 */
type Payment = {
    waiting: string;
    done: string;
    settings: PaddleOverlay;
};

const toast = useXToast();

const waiting = ref<string | null>(null);

async function open(payment: Payment): Promise<void> {
    waiting.value = payment.waiting;

    try {
        const paid = await openPaddle(payment.settings);

        if (!paid) {
            waiting.value = null;

            return;
        }

        router.visit(payment.done, { onFinish: () => (waiting.value = null) });
    } catch {
        waiting.value = null;
        toast.error("Paddle's checkout did not open. Try again in a moment.");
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
    <Teleport to="body">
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
