<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { fill, planPeriodDefaults, yearlySaving } from './price';
import type { XBillingPeriod, XPlan } from './types';

const period = defineModel<XBillingPeriod>({ default: 'year' });

const props = withDefaults(
    defineProps<{
        /** Works out how much yearly saves, shown beside Yearly. */
        plans?: XPlan[];
        /** Names the choice for screen readers. */
        label?: string;
        monthlyText?: string;
        yearlyText?: string;
        /** Beside Yearly when it saves money. `{percent}` is filled in. Empty to leave it out. */
        saveText?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { plans: () => [], label: 'How often to pay', monthlyText: 'Monthly', yearlyText: 'Yearly', saveText: 'Save up to {percent}%', ...planPeriodDefaults },
);

const saving = computed(() => yearlySaving(props.plans));

const choices = computed(() => [
    { value: 'month' as const, text: props.monthlyText, note: '' },
    { value: 'year' as const, text: props.yearlyText, note: saving.value && props.saveText ? fill(props.saveText, { percent: saving.value }) : '' },
]);
</script>

<template>
    <RadioGroupRoot v-model="period" :aria-label="label" orientation="horizontal" loop :class="cn('x-plan-period inline-flex w-fit max-w-full gap-0.5 rounded-lg bg-muted p-1', props.class)">
        <RadioGroupItem
            v-for="choice in choices"
            :key="choice.value"
            :value="choice.value"
            class="inline-flex h-9 min-w-0 items-center gap-2 rounded-[calc(var(--radius)-0.25rem)] border border-transparent px-3.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring data-[state=checked]:border-border data-[state=checked]:bg-card data-[state=checked]:text-foreground"
        >
            {{ choice.text }}
            <span v-if="choice.note" class="inline-flex h-5 items-center rounded-full bg-success-ink/10 px-2 text-xs font-medium text-success-ink">{{ choice.note }}</span>
        </RadioGroupItem>
    </RadioGroupRoot>
</template>
