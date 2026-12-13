<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import { XNumberTicker } from '@/components/x/number-ticker';
import { formatMoney, type XMoneyValue } from './format';

const props = withDefaults(
    defineProps<{
        /** From the backend, or a number of minor units such as cents. */
        value: XMoneyValue | number | null | undefined;
        /** For a plain number. Defaults to the project's currency. */
        currency?: string;
        /** $1.3K, with the full amount on hover. */
        compact?: boolean;
        /** Shown when there is no amount. */
        empty?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { empty: '—', ...xConfig.components.money },
);

const money = computed(() => {
    const value = props.value;

    if (value === null || value === undefined) {
        return null;
    }

    const { minor, currency, formatted } = typeof value === 'number' ? { minor: value, currency: props.currency, formatted: formatMoney(value, props.currency) } : value;

    return { text: props.compact ? formatMoney(minor, currency, true) : formatted, title: props.compact ? formatted : undefined };
});
</script>

<template>
    <XNumberTicker :value="money?.text ?? empty" :class="cn('x-money whitespace-nowrap', props.class)" :title="money?.title" />
</template>
