<script setup lang="ts">
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion-v';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf, motionSpring } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        src?: string;
        /** Describes the picture. Leave it empty when the text around it already does. */
        alt?: string;
        /** How far it zooms: 2 is twice the size. */
        zoom?: number;
        /** Zoom while the pointer is over it, or on click until the next click. */
        trigger?: 'hover' | 'click';
        /** A wider area that starts the zoom, such as 'li' for the whole tile, found with closest(). */
        area?: string;
        /** The pointer over it: a magnifier, a crosshair, hidden while zoomed, or the normal arrow. */
        cursor?: 'zoom' | 'crosshair' | 'none' | 'default';
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { alt: '', zoom: 2, trigger: 'hover', cursor: 'zoom' },
);

defineSlots<{ default?: () => unknown }>();

const element = ref<HTMLElement>();
const zoomed = ref(false);

const cursorClass = computed(() => {
    if (props.disabled) {
        return undefined;
    }

    return {
        zoom: zoomed.value && props.trigger === 'click' ? 'cursor-zoom-out' : 'cursor-zoom-in',
        crosshair: 'cursor-crosshair',
        none: zoomed.value ? 'cursor-none' : undefined,
        default: undefined,
    }[props.cursor];
});

const spring = ref(motionSpring());
const originX = useMotionValue(50);
const originY = useMotionValue(50);
const scale = useMotionValue(1);
const smoothX = useSpring(originX, spring);
const smoothY = useSpring(originY, spring);
const smoothScale = useSpring(scale, spring);
const origin = useMotionTemplate`${smoothX}% ${smoothY}%`;

function follow(event: PointerEvent): void {
    const box = element.value?.getBoundingClientRect();

    if (!box?.width || !box.height) {
        return;
    }

    originX.set(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100)));
    originY.set(Math.min(100, Math.max(0, ((event.clientY - box.top) / box.height) * 100)));
}

/** Motion off, a touch screen, or disabled: the picture stays still. */
function canZoom(event: PointerEvent): boolean {
    return !props.disabled && event.pointerType !== 'touch' && motionOf(element.value) !== 'none';
}

function zoomTo(next: boolean): void {
    zoomed.value = next;
    scale.set(next ? props.zoom : 1);
}

function onEnter(event: PointerEvent): void {
    if (!canZoom(event)) {
        return;
    }

    spring.value = motionSpring(element.value);
    // Starts where the pointer comes in, not from the middle.
    follow(event);
    smoothX.jump(originX.get());
    smoothY.jump(originY.get());

    if (props.trigger === 'hover') {
        zoomTo(true);
    }
}

function onMove(event: PointerEvent): void {
    if (canZoom(event)) {
        follow(event);
    }
}

function onLeave(): void {
    zoomTo(false);
}

function onClick(event: MouseEvent): void {
    if (props.trigger === 'click' && canZoom(event as PointerEvent)) {
        zoomTo(!zoomed.value);
    }
}

let hoverArea: HTMLElement | null | undefined;

onMounted(() => {
    hoverArea = props.area ? element.value?.closest<HTMLElement>(props.area) : element.value;
    hoverArea?.addEventListener('pointerenter', onEnter);
    hoverArea?.addEventListener('pointermove', onMove);
    hoverArea?.addEventListener('pointerleave', onLeave);
    hoverArea?.addEventListener('click', onClick);
});

onBeforeUnmount(() => {
    hoverArea?.removeEventListener('pointerenter', onEnter);
    hoverArea?.removeEventListener('pointermove', onMove);
    hoverArea?.removeEventListener('pointerleave', onLeave);
    hoverArea?.removeEventListener('click', onClick);
});

watch(() => props.disabled, (disabled) => disabled && zoomTo(false));
</script>

<template>
    <span ref="element" :class="cn('x-image-zoom relative block overflow-hidden', cursorClass, props.class)">
        <motion.span class="block size-full will-change-transform" :style="{ scale: smoothScale, transformOrigin: origin }">
            <slot><img :src="src" :alt="alt" class="size-full object-cover" /></slot>
        </motion.span>
    </span>
</template>
