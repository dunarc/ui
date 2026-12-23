<script setup lang="ts">
import { Check, Minus, Pause } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import type { XBillingPeriod } from '@/components/x/pricing';
import { XRadioGroup } from '@/components/x/radio-group';
import { destroy as cancelPlan } from '@/routes/billing/subscription';
import type { BillingLeaving } from '@/types';
import { longDay } from './billing';

/*
 * Cancel at the end of the period paid for. Until then nothing changes, and Resume turns it back on.
 */
const props = defineProps<{
    plan: string;
    period: XBillingPeriod | null;
    renewsAt: string | null;
    leaving: BillingLeaving;
}>();

const emit = defineEmits<{
    /** Only need a break: switch to monthly instead. */
    monthly: [];
}>();

const open = defineModel<boolean>('open', { required: true });
const reason = ref<string | null>(null);
const saving = ref(false);

const reasons = [
    'It costs too much',
    'We only needed it for a while',
    'Something is missing',
    'Moving to another tool',
    'Something else',
].map((text) => ({ value: text, label: text }));

const end = computed(() => (props.period === 'year' ? 'year' : 'month'));
const ends = computed(() =>
    props.renewsAt ? longDay(props.renewsAt) : `the end of the ${end.value}`,
);

function confirm(): void {
    router.delete(cancelPlan().url, {
        data: { reason: reason.value },
        preserveScroll: true,
        onStart: () => (saving.value = true),
        onFinish: () => (saving.value = false),
        onSuccess: () => (open.value = false),
    });
}

function monthly(): void {
    open.value = false;
    emit('monthly');
}
</script>

<template>
    <XDialog
        v-model:open="open"
        :title="`Cancel ${plan}?`"
        :description="`Nothing changes until the end of the ${end} you paid for.`"
        :persistent="saving"
        size="md"
    >
        <div class="flex flex-col gap-6">
            <ol aria-label="What happens" class="flex flex-col">
                <li class="flex gap-3.5">
                    <span class="flex w-4 flex-col items-center">
                        <span
                            class="mt-1 size-3 rounded-full bg-primary ring-4 ring-primary/15"
                        />
                        <span class="my-1 w-px flex-1 bg-border" />
                    </span>
                    <span class="flex flex-col gap-0.5 pb-5">
                        <span class="text-sm font-medium">Today</span>
                        <span class="text-sm text-muted-foreground"
                            >{{ plan }} stays on. No more payments after this
                            one.</span
                        >
                    </span>
                </li>
                <li class="flex gap-3.5">
                    <span class="flex w-4 flex-col items-center">
                        <span
                            class="mt-1 size-3 rounded-full border-2 border-border bg-card"
                        />
                    </span>
                    <span class="flex flex-col gap-2">
                        <span class="text-sm font-medium"
                            >{{ ends }}
                            <span class="font-normal text-muted-foreground"
                                >· you move to {{ leaving.free }}</span
                            ></span
                        >
                        <span class="flex flex-col gap-1.5 text-sm">
                            <span class="flex gap-2">
                                <Check
                                    class="mt-0.5 size-4 shrink-0 text-success-ink"
                                    aria-hidden="true"
                                />
                                {{ leaving.keeps }}
                            </span>
                            <span
                                v-for="loss in leaving.loses"
                                :key="loss"
                                class="flex gap-2 text-muted-foreground"
                            >
                                <Minus
                                    class="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {{ loss }}
                            </span>
                        </span>
                    </span>
                </li>
            </ol>

            <XRadioGroup
                v-model="reason"
                label="Why are you leaving?"
                hint="Optional, it helps us."
                :options="reasons"
            />

            <div
                v-if="period === 'year'"
                class="flex flex-wrap items-center gap-3 rounded-card border border-border p-3.5"
            >
                <span
                    class="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-ink"
                >
                    <Pause class="size-4.5" aria-hidden="true" />
                </span>
                <span class="flex min-w-48 flex-1 flex-col gap-0.5">
                    <span class="text-sm font-medium">Only need a break?</span>
                    <span class="text-xs text-muted-foreground"
                        >Switch to monthly and stop any month. What is left of
                        the year is kept as credit.</span
                    >
                </span>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="outline"
                    @click="monthly"
                >
                    Switch to monthly
                </XButton>
            </div>
        </div>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="outline"
                :disabled="saving"
                @click="open = false"
            >
                Keep {{ plan }}
            </XButton>
            <XButton severity="danger" :loading="saving" @click="confirm">
                Cancel at the end of the {{ end }}
            </XButton>
        </template>
    </XDialog>
</template>
