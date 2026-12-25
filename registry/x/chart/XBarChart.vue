<script setup lang="ts" generic="T extends object">
import type { XChartSeries } from './types';
import XSeriesChart from './XSeriesChart.vue';

/** With `selectable`, the picked point, counted from the oldest. The newest, until one is picked. */
const selected = defineModel<number | null>('selected', { default: null });

const props = withDefaults(
    defineProps<{
        data: T[];
        /** Property written along the bottom, such as "month". */
        x: string;
        series: XChartSeries[];
        /** What the chart shows, for screen readers. */
        label: string;
        height?: number;
        /** One bar split into parts, instead of bars side by side. */
        stacked?: boolean;
        /** Numbers in the tooltip. */
        format?: (value: number) => string;
        /** Numbers on the axis, where space is short. */
        formatAxis?: (value: number) => string;
        /** People pick a point, by mouse or with the arrow keys, and it keeps its card. For a chart read one month at a time. */
        selectable?: boolean;
        /** Property written on the picked point's card, when it says more than `x`, such as "December 2026". */
        titleKey?: string;
        /** Small text after the number on the card, such as "+6.2%". */
        note?: (row: T, index: number) => string;
    }>(),
    { height: 240 },
);
</script>

<template>
    <XSeriesChart type="bar" v-bind="props" v-model:selected="selected" />
</template>
