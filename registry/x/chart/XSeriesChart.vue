<script setup lang="ts" generic="T extends object">
import { VisArea, VisAxis, VisCrosshair, VisGroupedBar, VisLine, VisStackedBar, VisTooltip, VisXYContainer } from '@unovis/vue';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { useMediaQuery } from '@/components/x/lib/media';
import { formatAxis as shortNumber, formatNumber, labelTicks, niceTicks, seriesColors } from './scale';
import { tooltipCard } from './tooltip';
import type { XChartSeries } from './types';
import XChartFrame from './XChartFrame.vue';

/** Shared by XLineChart and XBarChart. */
const props = defineProps<{
    type: 'line' | 'bar';
    data: T[];
    x: string;
    series: XChartSeries[];
    label: string;
    height: number;
    area?: boolean;
    stacked?: boolean;
    format?: (value: number) => string;
    formatAxis?: (value: number) => string;
    class?: HTMLAttributes['class'];
}>();

const still = useMediaQuery('(prefers-reduced-motion: reduce)');

const read = (row: T, key: string): unknown => (row as Record<string, unknown>)[key];
/** A missing number leaves a gap in a line instead of a false zero. */
const number = (row: T, key: string): number | undefined => {
    const value = read(row, key);

    return value === null || value === undefined || value === '' ? undefined : Number(value);
};
const show = (value: number | undefined): string => (value === undefined ? '—' : (props.format ?? formatNumber)(value));

const colors = computed(() => seriesColors(props.series));
const position = (_: T, index: number): number => index;
const values = computed(() => props.series.map((item) => (row: T) => number(row, item.key)));

const ticks = computed(() => {
    const rows = props.data.map((row) => props.series.map((item) => number(row, item.key) ?? 0));

    return niceTicks(props.stacked ? rows.flatMap((row) => [row.reduce((sum, value) => sum + Math.max(0, value), 0), row.reduce((sum, value) => sum + Math.min(0, value), 0)]) : rows.flat());
});

const xDomain = computed<[number, number]>(() => (props.type === 'bar' ? [-0.5, props.data.length - 0.5] : [0, Math.max(1, props.data.length - 1)]));
const xLabel = (index: number): string => String(read(props.data[index] ?? ({} as T), props.x) ?? '');

function tooltip(row: T | undefined): string | HTMLElement {
    return row ? tooltipCard(String(read(row, props.x)), props.series.map((item, index) => ({ label: item.label, value: show(number(row, item.key)), color: colors.value[index]! }))) : '';
}
</script>

<template>
    <XChartFrame
        v-slot="{ width }"
        :label="label"
        :height="height"
        :legend="series.map((item, index) => ({ label: item.label, color: colors[index]! }))"
        :head="['', ...series.map((item) => item.label)]"
        :rows="data.map((row) => [String(read(row, x)), ...series.map((item) => show(number(row, item.key)))])"
        :class="props.class"
    >
        <VisXYContainer v-if="data.length" :data="data" :height="height" :duration="still ? 0 : 400" :x-domain="xDomain" :y-domain="[ticks[0]!, ticks.at(-1)!]" :margin="{ top: 8, right: 8, bottom: 0, left: 0 }">
            <template v-if="type === 'line'">
                <template v-for="(item, index) in series" :key="item.key">
                    <VisArea v-if="area" :x="position" :y="values[index]!" :color="colors[index]" :opacity="0.1" curve-type="monotoneX" />
                    <VisLine :x="position" :y="values[index]!" :color="colors[index]" :line-width="2" curve-type="monotoneX" />
                </template>
            </template>
            <VisStackedBar v-else-if="stacked || series.length === 1" :x="position" :y="values" :color="(_: T, index: number) => colors[index]!" :bar-max-width="24" :bar-padding="0.3" :rounded-corners="4" />
            <VisGroupedBar v-else :x="position" :y="values" :color="(_: T, index: number) => colors[index]!" :group-max-width="28 * series.length" :group-padding="0.25" :bar-padding="0.1" :rounded-corners="4" />
            <VisAxis type="x" :tick-values="labelTicks(data.length, width)" :tick-format="(tick: number | Date) => xLabel(Number(tick))" :grid-line="false" :tick-line="false" :domain-line="false" :tick-padding="10" />
            <VisAxis type="y" :tick-values="ticks" :tick-format="(tick: number | Date) => (formatAxis ?? shortNumber)(Number(tick))" :tick-line="false" :domain-line="false" :tick-padding="8" />
            <VisTooltip :horizontal-shift="12" :vertical-shift="12" />
            <!-- VisCrosshair ignores hyphenated options, so these stay in camelCase. -->
            <VisCrosshair :template="tooltip" :x="position" :y="type === 'line' ? values : []" :color="(_: T, index: number) => colors[index]!" strokeColor="var(--card)" :strokeWidth="2" :circleRadius="5" :visibilityThreshold="0" :hideWhenFarFromPointer="false" />
        </VisXYContainer>
    </XChartFrame>
</template>
