<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

/** The buttons over a selectable chart, one for each point, and the line, dot and card of the picked one. */
const selected = defineModel<number | null>({ default: null });

const props = defineProps<{
    points: { title: string; rows: { label: string; value: string; color: string }[]; note: string; /** From the top, 0 to 1. */ y: number }[];
    /** Where the chart is drawn, in pixels. */
    plot: { left: number; top: number; width: number; height: number };
    label: string;
}>();

const root = useTemplateRef<HTMLElement>('root');

/** The newest one, until another is picked. */
const current = computed(() => Math.min(selected.value ?? props.points.length - 1, props.points.length - 1));
const point = computed(() => props.points[current.value]!);
const left = computed(() => ((current.value + 0.5) / props.points.length) * props.plot.width);
const top = computed(() => point.value.y * props.plot.height);
/** Past the middle the card goes on the left, so it never leaves the chart. */
const flipped = computed(() => left.value > props.plot.width / 2);

const read = (index: number): string => {
    const { title, rows, note } = props.points[index]!;

    return `${title}: ${rows.map((row) => (rows.length > 1 ? `${row.label} ${row.value}` : row.value)).join(', ')}${note ? `, ${note}` : ''}`;
};

async function move(event: KeyboardEvent): Promise<void> {
    const last = props.points.length - 1;
    const next = { ArrowLeft: current.value - 1, ArrowRight: current.value + 1, Home: 0, End: last }[event.key];

    if (next === undefined) {
        return;
    }

    event.preventDefault();
    selected.value = Math.min(last, Math.max(0, next));
    await nextTick();
    root.value?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus();
}
</script>

<template>
    <div ref="root" role="group" :aria-label="label" class="absolute" :style="{ left: `${plot.left}px`, top: `${plot.top}px`, width: `${plot.width}px`, height: `${plot.height}px` }" @keydown="move">
        <span class="pointer-events-none absolute inset-y-0 w-0 border-l border-dashed border-border-strong transition-[left] duration-200 motion-reduce:transition-none" :style="{ left: `${left}px` }" aria-hidden="true" />
        <span
            class="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-card transition-[left,top] duration-200 motion-reduce:transition-none"
            :style="{ left: `${left}px`, top: `${top}px`, backgroundColor: point.rows[0]?.color }"
            aria-hidden="true"
        />
        <div class="flex size-full">
            <button
                v-for="(_, index) in points"
                :key="index"
                type="button"
                :aria-label="read(index)"
                :aria-pressed="index === current"
                :tabindex="index === current ? 0 : -1"
                :class="cn('h-full min-w-0 flex-1 cursor-pointer rounded-md hover:bg-foreground/3', focusClass)"
                @click="selected = index"
            />
        </div>
        <div
            :class="[
                'x-chart-card pointer-events-none absolute z-1 flex flex-col gap-0.5 rounded-lg bg-foreground px-3 py-2 text-xs whitespace-nowrap text-background transition-[left,top] duration-200 motion-reduce:transition-none',
                flipped ? '-translate-x-[calc(100%+0.75rem)]' : 'translate-x-3',
            ]"
            :style="{ left: `${left}px`, top: `${Math.min(Math.max(0, top - 60), Math.max(0, plot.height - 60))}px` }"
            aria-hidden="true"
        >
            <span class="text-[0.6875rem] opacity-70">{{ point.title }}</span>
            <span v-for="(row, index) in point.rows" :key="row.label" class="tabular-nums">
                <template v-if="point.rows.length > 1">{{ row.label }} </template>{{ row.value }}<span v-if="index === 0 && point.note" class="opacity-65"> · {{ point.note }}</span>
            </span>
        </div>
    </div>
</template>
