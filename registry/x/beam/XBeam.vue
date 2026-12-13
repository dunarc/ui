<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import type { ComponentPublicInstance, HTMLAttributes } from 'vue';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

type Target = HTMLElement | ComponentPublicInstance | null | undefined;

const props = withDefaults(
    defineProps<{
        /** The box both ends sit in. Make it `relative`, and put the beam inside it. */
        container: Target;
        from: Target;
        to: Target;
        /** Bends the line up, or down with a negative number, in pixels. */
        curvature?: number;
        /** A straight line. By default the line leaves `from` level and curves into `to`, like a cable. */
        straight?: boolean;
        /** The light runs from `to` back to `from`. */
        reverse?: boolean;
        /** Seconds for the light to travel the line. */
        duration?: number;
        /** Seconds to wait before it first starts. */
        delay?: number;
        /** How many times the light runs. It keeps going by default. */
        repeat?: number;
        /** Seconds between runs. */
        repeatDelay?: number;
        /** The front of the light. */
        colorFrom?: string;
        /** The tail of the light. */
        colorTo?: string;
        /** The line the light travels. */
        pathColor?: string;
        pathOpacity?: number;
        pathWidth?: number;
        /** Moves the start away from the middle of `from`, in pixels. */
        startXOffset?: number;
        startYOffset?: number;
        /** Moves the end away from the middle of `to`, in pixels. */
        endXOffset?: number;
        endYOffset?: number;
        class?: HTMLAttributes['class'];
    }>(),
    {
        curvature: 0,
        duration: 5,
        delay: 0,
        repeat: Infinity,
        repeatDelay: 0,
        colorFrom: 'var(--chart-2)',
        colorTo: 'var(--chart-7)',
        pathColor: 'var(--muted-foreground)',
        pathOpacity: 0.2,
        pathWidth: 2,
        startXOffset: 0,
        startYOffset: 0,
        endXOffset: 0,
        endYOffset: 0,
    },
);

const elementOf = (target: Target): HTMLElement | null => {
    const element = target && '$el' in target ? target.$el : target;

    return element instanceof HTMLElement ? element : null;
};

const svg = ref<SVGSVGElement>();
const gradient = ref<SVGLinearGradientElement>();
const path = ref('');
const size = ref({ width: 0, height: 0 });
const id = `x-beam-${useId()}`;
/** Where the line starts and ends, which the light travels between. */
let ends = { x1: 0, y1: 0, x2: 0, y2: 0 };

function draw(): void {
    const box = elementOf(props.container)?.getBoundingClientRect();
    const start = elementOf(props.from)?.getBoundingClientRect();
    const end = elementOf(props.to)?.getBoundingClientRect();

    if (!box || !start || !end) {
        return;
    }

    const x1 = start.left - box.left + start.width / 2 + props.startXOffset;
    const y1 = start.top - box.top + start.height / 2 + props.startYOffset;
    const x2 = end.left - box.left + end.width / 2 + props.endXOffset;
    const y2 = end.top - box.top + end.height / 2 + props.endYOffset;
    // The bend's control point: level with the start for a natural curve, or on the middle of a straight line.
    const controlY = (props.straight ? (y1 + y2) / 2 : y1) - props.curvature;
    const next = `M ${x1},${y1} Q ${(x1 + x2) / 2},${controlY} ${x2},${y2}`;

    if (next !== path.value || box.width !== size.value.width || box.height !== size.value.height) {
        size.value = { width: box.width, height: box.height };
        path.value = next;
    }

    ends = props.reverse ? { x1: x2, y1: y2, x2: x1, y2: y1 } : { x1, y1, x2, y2 };
}

/** Fast at first, slowing to a stop: easeOutExpo. */
const ease = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** Moves the light: its front at `travelled` pixels along the line, with the colours fading behind it. */
function place(travelled: number): void {
    const { x1, y1, x2, y2 } = ends;
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const band = Math.max(size.value.width, size.value.height) * 0.1;
    const at = (distance: number) => [x1 + ((x2 - x1) * distance) / length, y1 + ((y2 - y1) * distance) / length];
    const [frontX, frontY] = at(travelled);
    const [backX, backY] = at(travelled - band);

    gradient.value?.setAttribute('x1', String(frontX));
    gradient.value?.setAttribute('y1', String(frontY));
    gradient.value?.setAttribute('x2', String(backX));
    gradient.value?.setAttribute('y2', String(backY));
}

let frame = 0;
let started = 0;
let measured = 0;
let scale = 1;
let visible = true;

function tick(now: number): void {
    frame = requestAnimationFrame(tick);

    // The ends may move without changing size, such as when a panel above opens.
    if (now - measured > 250) {
        measured = now;
        draw();
        // The slow-motion factor of the motion setting.
        scale = Number.parseFloat(getComputedStyle(svg.value!).getPropertyValue('--x-motion-scale')) || 1;
    }

    if (!visible) {
        return;
    }

    const run = props.duration * 1000 * scale;
    const cycle = run + props.repeatDelay * 1000 * scale;
    const elapsed = now - started - props.delay * 1000 * scale;
    const round = Math.floor(elapsed / cycle);
    const length = Math.hypot(ends.x2 - ends.x1, ends.y2 - ends.y1);
    const band = Math.max(size.value.width, size.value.height) * 0.1;

    // Before the first run, between runs and after the last one, the light waits out of sight behind the start.
    const progress = elapsed < 0 || round >= props.repeat ? 0 : Math.min(1, (elapsed - round * cycle) / run);

    // A few pixels past each end, so the round cap of the light is out of sight too.
    const margin = props.pathWidth * 2;

    place(ease(progress) * (length + band + margin * 2) - margin);
}

let resizes: ResizeObserver | undefined;
let view: IntersectionObserver | undefined;

function start(): void {
    cancelAnimationFrame(frame);
    resizes?.disconnect();
    draw();

    resizes = new ResizeObserver(draw);
    [props.container, props.from, props.to].map(elementOf).forEach((element) => element && resizes!.observe(element));

    // With motion off the line stays, and the light is not drawn.
    if (motionOf(svg.value) === 'none') {
        return;
    }

    started = performance.now();
    frame = requestAnimationFrame(tick);
}

onMounted(() => {
    start();
    // Off screen, the light stops moving, so a long page of diagrams costs nothing.
    view = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? true));
    view.observe(svg.value!);
});

watch(() => [props.container, props.from, props.to, props.curvature, props.straight, props.reverse, props.startXOffset, props.startYOffset, props.endXOffset, props.endYOffset], start);

onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    resizes?.disconnect();
    view?.disconnect();
});
</script>

<template>
    <svg
        ref="svg"
        aria-hidden="true"
        fill="none"
        :width="size.width"
        :height="size.height"
        :viewBox="`0 0 ${size.width} ${size.height}`"
        :class="cn('x-beam pointer-events-none absolute top-0 left-0', props.class)"
    >
        <defs>
            <linearGradient :id="id" ref="gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="0">
                <stop offset="0" :stop-color="colorFrom" stop-opacity="0" />
                <stop offset="0" :stop-color="colorFrom" />
                <stop offset="0.325" :stop-color="colorTo" />
                <stop offset="1" :stop-color="colorTo" stop-opacity="0" />
            </linearGradient>
        </defs>
        <path :d="path" :stroke="pathColor" :stroke-width="pathWidth" :stroke-opacity="pathOpacity" stroke-linecap="round" />
        <path class="x-beam-light" :d="path" :stroke="`url(#${id})`" :stroke-width="pathWidth" stroke-linecap="round" />
    </svg>
</template>

<style>
[data-motion='none'] .x-beam-light {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-beam-light {
        display: none;
    }
}
</style>
