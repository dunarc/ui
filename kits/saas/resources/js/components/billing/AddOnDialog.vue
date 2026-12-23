<script setup lang="ts">
import { CreditCard, HardDrive, Package } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { formatPrice } from '@/components/x/pricing';
import { XRadioCards } from '@/components/x/radio-cards';
import { XValueStepper } from '@/components/x/value-stepper';
import { store as buy } from '@/routes/billing/add-ons';
import type { BillingAddOn, BillingCard } from '@/types';
import { cardName, money, storageSize } from './billing';

/*
 * An add-on bought once, such as more storage. The card on file is charged at once, or another card is added
 * on the provider's page.
 */
const props = defineProps<{
    addOn: BillingAddOn | null;
    payer: string;
    plan: string;
    /** Bytes. */
    storage: { used: number; limit: number | null };
    card: BillingCard | null;
    currency: string;
    provider: string;
    local: boolean;
}>();

const open = defineModel<boolean>('open', { required: true });
const quantity = ref(1);
const pay = ref<'saved' | 'new'>('saved');
const saving = ref(false);

watch(open, (isOpen) => {
    if (isOpen) {
        quantity.value = 1;
        pay.value = props.card || props.local ? 'saved' : 'new';
    }
});

const total = computed(() => (props.addOn?.amount ?? 0) * quantity.value);
const gb = 1024 ** 3;

/* Storage before and after, as parts of one bar. */
const bar = computed(() => {
    const addOn = props.addOn;
    const limit = props.storage.limit;

    if (!addOn?.storageGb || limit === null) {
        return null;
    }

    const extra = addOn.storageGb * quantity.value * gb;
    const after = limit + extra;

    return {
        before: storageSize(limit),
        after: storageSize(after),
        extra: storageSize(extra),
        used: (props.storage.used / after) * 100,
        plan: ((limit - props.storage.used) / after) * 100,
        added: (extra / after) * 100,
    };
});

const payWith = computed(() => [
    {
        value: 'saved',
        label: props.card ? cardName(props.card) : 'The card on file',
        description: 'Charged now, no new page',
    },
    {
        value: 'new',
        label: 'Another card',
        description: `You add it on ${props.provider}'s page`,
    },
]);

function confirm(): void {
    const addOn = props.addOn;

    if (!addOn) {
        return;
    }

    router.post(
        buy({ addOn: addOn.key }).url,
        {
            quantity: quantity.value,
            card: pay.value,
        },
        {
            preserveScroll: true,
            onStart: () => (saving.value = true),
            onFinish: () => (saving.value = false),
            onSuccess: () => (open.value = false),
        },
    );
}
</script>

<template>
    <XDialog
        v-model:open="open"
        :title="
            addOn?.storageGb ? 'More storage for files' : (addOn?.name ?? '')
        "
        :description="`Pay once and it is yours. It stays with ${payer}, even if you change plans.`"
        :persistent="saving"
        size="md"
    >
        <div v-if="addOn" class="flex flex-col gap-5">
            <div
                v-if="addOn.many"
                class="flex flex-wrap items-center gap-4 rounded-card border border-border p-4"
            >
                <span class="flex min-w-40 flex-1 flex-col gap-0.5">
                    <span class="text-sm font-medium">How much?</span>
                    <span class="text-[0.8125rem] text-muted-foreground"
                        ><span class="tabular-nums text-foreground">{{
                            formatPrice(addOn.amount, currency)
                        }}</span>
                        for each
                        {{
                            addOn.storageGb ? `${addOn.storageGb} GB` : 'one'
                        }}</span
                    >
                </span>
                <XValueStepper
                    :value="
                        addOn.storageGb
                            ? `${addOn.storageGb * quantity} GB`
                            : String(quantity)
                    "
                    :previous-label="
                        addOn.storageGb
                            ? `${addOn.storageGb} GB less`
                            : 'One less'
                    "
                    :next-label="
                        addOn.storageGb
                            ? `${addOn.storageGb} GB more`
                            : 'One more'
                    "
                    :previous-disabled="quantity <= 1"
                    :next-disabled="quantity >= 20"
                    @previous="quantity--"
                    @next="quantity++"
                />
            </div>

            <div v-if="bar" class="flex flex-col gap-2.5">
                <div class="flex items-baseline justify-between gap-3 text-sm">
                    <span class="text-muted-foreground"
                        >Storage after this</span
                    >
                    <span class="tabular-nums"
                        ><span class="text-muted-foreground">{{
                            bar.before
                        }}</span>
                        → <b class="font-medium">{{ bar.after }}</b></span
                    >
                </div>
                <div
                    aria-hidden="true"
                    class="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
                >
                    <span
                        class="bg-foreground/70"
                        :style="{ width: `${bar.used}%` }"
                    />
                    <span
                        class="bg-primary/40"
                        :style="{ width: `${bar.plan}%` }"
                    />
                    <span
                        class="bg-primary"
                        :style="{ width: `${bar.added}%` }"
                    />
                </div>
                <div
                    class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
                >
                    <span class="flex items-center gap-1.5"
                        ><span
                            class="size-2 rounded-full bg-foreground/70"
                        />Used, {{ storageSize(storage.used) }}</span
                    >
                    <span class="flex items-center gap-1.5"
                        ><span class="size-2 rounded-full bg-primary/40" />{{
                            plan
                        }}, {{ bar.before }}</span
                    >
                    <span class="flex items-center gap-1.5"
                        ><span class="size-2 rounded-full bg-primary" />This
                        add-on, {{ bar.extra }}</span
                    >
                </div>
            </div>
            <div
                v-else
                class="flex items-center gap-3 rounded-card border border-border p-4"
            >
                <span
                    class="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                >
                    <component
                        :is="addOn.storageGb ? HardDrive : Package"
                        class="size-4.5"
                        aria-hidden="true"
                    />
                </span>
                <span class="text-sm text-muted-foreground">{{
                    addOn.note
                }}</span>
            </div>

            <XRadioCards
                v-if="card && !local"
                v-model="pay"
                label="Pay with"
                :options="payWith"
                :columns="2"
            />
            <p
                v-else-if="!local"
                class="flex items-center gap-2 text-sm text-muted-foreground"
            >
                <CreditCard class="size-4" aria-hidden="true" />
                You add a card on {{ provider }}'s page, then come back here.
            </p>
        </div>

        <template #footer>
            <span class="me-auto flex flex-col">
                <span class="text-sm font-medium tabular-nums">{{
                    money(total, currency)
                }}</span>
                <span class="text-xs text-muted-foreground"
                    >One payment, plus tax</span
                >
            </span>
            <XButton
                severity="neutral"
                scheme="outline"
                :disabled="saving"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton :loading="saving" @click="confirm">
                {{
                    pay === 'new' && !local
                        ? 'Continue to payment'
                        : `Pay ${money(total, currency)}`
                }}
            </XButton>
        </template>
    </XDialog>
</template>
