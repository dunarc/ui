<script setup lang="ts">
import { computed, ref } from 'vue';
import { XBarChart } from '@/components/x/chart';
import { XSelectButton } from '@/components/x/select-button';
import type { Throughput } from '@/types/overview';

/* Projects started and completed, by day, week or month. */
const props = defineProps<{ throughput: Throughput }>();

const period = ref<'days' | 'weeks' | 'months'>('weeks');
const current = computed(() => props.throughput[period.value]);

const options = [
    { value: 'days', label: 'Days' },
    { value: 'weeks', label: 'Weeks' },
    { value: 'months', label: 'Months' },
];

const series = [
    { key: 'started', label: 'Started', color: 'var(--color-primary)' },
    {
        key: 'completed',
        label: 'Completed',
        color: 'color-mix(in oklab, var(--color-primary) 35%, var(--color-card))',
    },
];

const unit = computed(() => current.value.unit);
const averages = {
    day: 'Daily average',
    week: 'Weekly average',
    month: 'Monthly average',
};

/** "this week", or "Dec 1" for an earlier one. */
const bestWhen = computed(() => {
    const label = current.value.best.label;

    return label.startsWith('This ') || label === 'Today'
        ? label.toLowerCase()
        : label;
});

const stats = computed(() => [
    {
        label: averages[unit.value],
        value: current.value.average,
        note: 'started',
    },
    {
        label: `Best ${unit.value}`,
        value: current.value.best.value,
        note: bestWhen.value,
    },
    {
        label: 'On time',
        value:
            props.throughput.onTime === null
                ? '–'
                : `${props.throughput.onTime}%`,
        note: 'of completed',
    },
    {
        label: 'Average length',
        value: props.throughput.averageLength ?? '–',
        note: 'days',
    },
]);
</script>

<template>
    <section
        class="flex min-w-0 flex-col rounded-card border border-card-border bg-card"
    >
        <div class="flex flex-wrap items-start gap-3.5 px-5 pt-5 sm:px-6">
            <div class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1.5">
                <h2 class="text-base font-semibold">Project throughput</h2>
                <p
                    class="flex flex-wrap items-baseline gap-x-2 text-[0.8125rem] text-muted-foreground"
                >
                    <span
                        class="font-mono text-lg font-medium text-foreground"
                        >{{ current.started }}</span
                    >
                    projects started in {{ current.span }} {{ unit }}s
                    <span
                        v-if="current.change"
                        :class="[
                            'rounded-sm px-1.5 py-0.5 font-mono text-xs font-medium',
                            current.change.startsWith('-')
                                ? 'bg-destructive/10 text-destructive-ink'
                                : 'bg-success/12 text-success-ink',
                        ]"
                        >{{ current.change }}</span
                    >
                </p>
            </div>
            <XSelectButton
                v-model="period"
                :options
                size="sm"
                aria-label="Period"
            />
        </div>
        <div class="px-3 pt-4 pb-2 sm:px-4">
            <XBarChart
                :data="current.points"
                x="label"
                :series
                :height="250"
                :label="`Projects started and completed each ${unit} for the last ${current.span} ${unit}s.`"
            />
        </div>
        <dl
            class="mt-auto grid grid-cols-2 border-t border-border sm:grid-cols-4"
        >
            <div
                v-for="(stat, index) in stats"
                :key="stat.label"
                :class="[
                    'flex flex-col gap-1 px-5 py-3.5 sm:px-6',
                    index % 2 === 0 && 'border-r border-border',
                    index === 1 && 'sm:border-r',
                    index < 2 && 'border-b border-border sm:border-b-0',
                ]"
            >
                <dt class="text-[0.8125rem] text-muted-foreground">
                    {{ stat.label }}
                </dt>
                <dd class="font-mono text-lg font-medium">
                    {{ stat.value }}
                    <span class="text-xs font-normal text-muted-foreground">{{
                        stat.note
                    }}</span>
                </dd>
            </div>
        </dl>
    </section>
</template>
