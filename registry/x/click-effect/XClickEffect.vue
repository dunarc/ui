<script setup lang="ts">
import { ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf, motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** A ring that grows from the click, or sparks that fly out from it. */
        variant?: 'ring' | 'burst';
        /** Defaults to the brand colour. */
        color?: string;
        /** Pixels across, at its largest. */
        size?: number;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'ring', size: 48, as: 'div' },
);

const element = ref<HTMLElement>();

/** Adds a mark where the pointer went down, plays it, then removes it. Clicks go through at once. */
function play(event: PointerEvent): void {
    const root = element.value;

    if (!root || motionOf(root) === 'none') {
        return;
    }

    const box = root.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const duration = Math.max(250, motionTime(root, 'duration-slow') * 1.2);
    const color = props.color ?? 'var(--primary-ink)';

    const parts =
        props.variant === 'ring'
            ? [{ size: props.size, style: `border: 2px solid ${color}; border-radius: 9999px;`, to: { scale: 1, translate: '0 0' } }]
            : Array.from({ length: 8 }, (_, index) => {
                const angle = (index / 8) * Math.PI * 2;

                return { size: 5, style: `background: ${color}; border-radius: 9999px;`, to: { scale: 1, translate: `${Math.cos(angle) * props.size * 0.6}px ${Math.sin(angle) * props.size * 0.6}px` } };
            });

    for (const part of parts) {
        const mark = document.createElement('span');

        mark.setAttribute('aria-hidden', 'true');
        mark.style.cssText = `position: absolute; pointer-events: none; left: ${x - part.size / 2}px; top: ${y - part.size / 2}px; width: ${part.size}px; height: ${part.size}px; ${part.style}`;
        root.append(mark);
        mark.animate(
            [
                { opacity: 1, scale: props.variant === 'ring' ? 0 : 1, translate: '0 0' },
                { opacity: 0, ...part.to },
            ],
            { duration, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        ).finished.finally(() => mark.remove());
    }
}
</script>

<template>
    <component :is="as" ref="element" :class="cn('x-click-effect relative', props.class)" @pointerdown="play">
        <slot />
    </component>
</template>
