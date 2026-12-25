<script setup lang="ts">
import { XSkeleton } from '@/components/x/skeleton';
import type { Bill } from '@/types';
import { money } from './billing';

/*
 * The lines of a bill, from the provider: the plan, a discount, the credit for unused time and tax, then
 * what is due today. Checkout and the change-plan window both show it.
 */
defineProps<{
    bill: Bill | null;
    loading?: boolean;
    /** The total's label. */
    dueText?: string;
}>();

const tone: Record<string, string> = {
    discount: 'text-success-ink',
    credit: 'text-success-ink',
};
</script>

<template>
    <dl class="flex flex-col gap-3 text-sm" :aria-busy="loading || undefined">
        <template v-if="bill">
            <div
                v-for="(line, index) in bill.lines"
                :key="index"
                class="flex items-start justify-between gap-3"
            >
                <dt class="flex min-w-0 flex-col gap-0.5">
                    <span class="text-muted-foreground">{{ line.label }}</span>
                    <span
                        v-if="line.note"
                        class="text-xs text-muted-foreground/80"
                        >{{ line.note }}</span
                    >
                </dt>
                <dd :class="['shrink-0 tabular-nums', tone[line.kind]]">
                    {{ money(line.amount, bill.currency) }}
                </dd>
            </div>
        </template>
        <template v-else>
            <XSkeleton class="h-5 w-full" />
            <XSkeleton class="h-5 w-2/3" />
        </template>
        <div
            class="flex items-baseline justify-between gap-3 border-t border-dashed border-border pt-3.5"
        >
            <dt class="font-semibold">{{ dueText ?? 'Due today' }}</dt>
            <dd
                class="text-2xl font-medium tracking-tight tabular-nums transition-opacity"
                :class="loading && 'opacity-50'"
            >
                <template v-if="bill">{{
                    money(Math.max(bill.due, 0), bill.currency)
                }}</template>
                <XSkeleton v-else class="h-7 w-24" />
            </dd>
        </div>
    </dl>
</template>
