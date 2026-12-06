<script setup lang="ts" generic="T extends object">
import type { XChartSeries } from './types';
import XSeriesChart from './XSeriesChart.vue';

withDefaults(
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
    }>(),
    { height: 240 },
);
</script>

<template>
    <XSeriesChart type="bar" v-bind="$props" />
</template>
