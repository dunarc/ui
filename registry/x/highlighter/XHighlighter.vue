<script setup lang="ts">
import { annotate } from 'rough-notation';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

export type XHighlighterAction = 'highlight' | 'underline' | 'box' | 'circle' | 'bracket' | 'strike-through' | 'crossed-off';

const props = withDefaults(
    defineProps<{
        /** The mark drawn by hand around the words. */
        action?: XHighlighterAction;
        /** Any CSS colour, theme colours too. A soft marker yellow for `highlight`, the brand colour for the others. */
        color?: string;
        /** Pixels. */
        strokeWidth?: number;
        /** Milliseconds to draw it. Follows the motion setting's speed. */
        duration?: number;
        /** Milliseconds to wait before drawing, to draw several marks one after another. */
        delay?: number;
        /** Times each line is drawn. More looks rougher, like a real pen. */
        iterations?: number;
        /** Pixels between the words and the mark. More for a circle, box or bracket, which go around the words. */
        padding?: number;
        /** For `bracket`: the sides to draw. */
        brackets?: ('left' | 'right' | 'top' | 'bottom')[];
        /** Marks each line of words that wrap, instead of one box around them all. */
        multiline?: boolean;
        /** Draws when it scrolls into view, not when the page loads. */
        inView?: boolean;
        /** Turn it off to take the mark away, and on to draw it again. */
        show?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { action: 'highlight', strokeWidth: 1.5, duration: 600, delay: 0, iterations: 2, brackets: () => ['left', 'right'], multiline: true, show: true },
);

/** Marks that go around the words need more room than a line under or through them. */
const roomAround: Partial<Record<XHighlighterAction, number>> = { circle: 8, box: 5, bracket: 4 };

const element = ref<HTMLElement>();
let annotation: ReturnType<typeof annotate> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let view: IntersectionObserver | undefined;
let theme: MutationObserver | undefined;
let seen = false;

/** The drawing is SVG, which needs a real colour, so theme colours such as var(--primary-ink) are worked out first. */
function resolveColor(): string {
    const color = props.color ?? (props.action === 'highlight' ? 'color-mix(in oklab, var(--chart-4) 45%, transparent)' : 'var(--primary-ink)');
    const probe = document.createElement('span');

    probe.style.color = color;
    element.value!.append(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();

    return resolved || color;
}

function draw(): void {
    clearTimeout(timer);
    annotation?.remove();
    annotation = undefined;

    if (!element.value || !props.show || (props.inView && !seen)) {
        return;
    }

    const still = motionOf(element.value) === 'none';
    const scale = Number.parseFloat(getComputedStyle(element.value).getPropertyValue('--x-motion-scale')) || 1;

    annotation = annotate(element.value, {
        type: props.action,
        color: resolveColor(),
        strokeWidth: props.strokeWidth,
        animate: !still,
        animationDuration: props.duration * scale,
        iterations: props.iterations,
        padding: props.padding ?? roomAround[props.action] ?? 2,
        brackets: props.brackets,
        multiline: props.multiline,
    });

    const current = annotation;

    timer = setTimeout(() => current.show(), still ? 0 : props.delay * scale);
}

onMounted(() => {
    if (props.inView) {
        view = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    seen = true;
                    view?.disconnect();
                    draw();
                }
            },
            { rootMargin: '-10% 0px' },
        );
        view.observe(element.value!);
    } else {
        draw();
    }

    // Light and dark mode have their own colours, so the mark is drawn again in the new ones, at once.
    theme = new MutationObserver(() => {
        if (annotation?.isShowing()) {
            annotation.color = resolveColor();
        }
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});

watch(() => [props.action, props.color, props.strokeWidth, props.iterations, props.padding, props.brackets, props.multiline, props.show], draw);

onBeforeUnmount(() => {
    clearTimeout(timer);
    annotation?.remove();
    view?.disconnect();
    theme?.disconnect();
});
</script>

<template>
    <!-- The outer span holds the drawing, which is placed next to the words. -->
    <span :class="cn('x-highlighter relative', props.class)">
        <span ref="element" class="relative"><slot /></span>
    </span>
</template>
