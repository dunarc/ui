<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{
    /** What the chart shows, for screen readers. */
    label: string;
    height: number;
    legend: { label: string; color: string }[];
    /** The same numbers as text. First cell of each row is its heading. */
    head: string[];
    rows: string[][];
    class?: HTMLAttributes['class'];
}>();

defineSlots<{
    default: (props: { width: number }) => unknown;
    /** Over the drawing, and read by screen readers, unlike the drawing itself. */
    overlay?: () => unknown;
}>();

// Charts need a measured box, so they are drawn in the browser. The height is reserved, so nothing jumps.
const box = ref<HTMLElement>();
const width = ref(0);
let observer: ResizeObserver | undefined;

onMounted(() => {
    width.value = box.value!.clientWidth;
    observer = new ResizeObserver(() => (width.value = box.value?.clientWidth ?? 0));
    observer.observe(box.value!);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <figure :class="cn('x-chart flex min-w-0 flex-col gap-4', props.class)">
        <ul v-if="legend.length > 1" class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-hidden="true">
            <li v-for="item in legend" :key="item.label" class="flex items-center gap-2"><span class="size-2.5 rounded-[0.1875rem]" :style="{ backgroundColor: item.color }" />{{ item.label }}</li>
        </ul>
        <div class="relative min-w-0">
            <div ref="box" class="x-chart__plot min-w-0" aria-hidden="true" :style="{ height: `${height}px` }"><slot v-if="width > 0" :width="width" /></div>
            <slot v-if="width > 0" name="overlay" />
        </div>
        <div class="sr-only">
            <table>
                <caption>{{ label }}</caption>
                <thead><tr><component :is="cell ? 'th' : 'td'" v-for="cell in head" :key="cell" :scope="cell ? 'col' : undefined">{{ cell }}</component></tr></thead>
                <tbody><tr v-for="(row, index) in rows" :key="index"><th scope="row">{{ row[0] }}</th><td v-for="(cell, column) in row.slice(1)" :key="column">{{ cell }}</td></tr></tbody>
            </table>
        </div>
    </figure>
</template>

<style>
.x-chart__plot {
    --vis-font-family: var(--font-family);
    --vis-axis-grid-color: var(--border);
    --vis-axis-grid-opacity: 0.6;
    --vis-axis-grid-line-dasharray: none;
    --vis-axis-tick-label-color: var(--muted-foreground);
    --vis-axis-tick-label-font-size: 12px;
    --vis-crosshair-line-stroke-color: var(--border-strong);
    --vis-crosshair-line-stroke-opacity: 1;
    /* The card colour around each part leaves a thin gap between them. */
    --vis-stacked-bar-stroke-color: var(--card);
    --vis-stacked-bar-stroke-width: 1px;
    --vis-donut-segment-stroke-color: var(--card);
    --vis-donut-background-color: var(--muted);
    --vis-dark-donut-background-color: var(--muted);
    --vis-tooltip-background-color: transparent;
    --vis-tooltip-border-color: transparent;
    --vis-tooltip-shadow-color: transparent;
    --vis-tooltip-backdrop-filter: none;
    --vis-tooltip-padding: 0;
}
</style>
