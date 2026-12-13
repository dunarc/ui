<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { dimPath, roundedRect, type Box } from './place';

const props = defineProps<{
    /** The cutout. Without it the whole page dims, for a step in the middle. */
    hole?: Box;
    radius: number;
    screen: { width: number; height: number };
    /** 'none' draws only a ring round the element, and leaves the page usable. */
    spotlight: 'dim' | 'none';
    /** Clicks reach the element through the cutout. */
    interactive: boolean;
    /** Blurs the dimmed page by this many pixels. 0 leaves it sharp. */
    blur: number;
}>();

const dim = computed(() => dimPath(props.screen, props.hole, props.radius));
const ring = computed(() => (props.hole ? roundedRect(props.hole, props.radius) : ''));
const blurs = computed(() => props.blur > 0 && props.spotlight === 'dim');
/** The blur covers the same shape as the dim, so the element in the cutout stays sharp. */
const blurStyle = computed(() => ({
    backdropFilter: `blur(${props.blur}px)`,
    WebkitBackdropFilter: `blur(${props.blur}px)`,
    clipPath: `path(evenodd, '${dim.value}')`,
}));
</script>

<!-- One layer over the whole page. The dimmed part takes the clicks, so a stray click never reaches the page or loses the tour. -->
<template>
    <div v-if="blurs" class="x-tour-blur pointer-events-none fixed inset-0" :style="blurStyle" aria-hidden="true" />
    <svg class="x-tour-spotlight pointer-events-none fixed inset-0 size-full" :viewBox="`0 0 ${screen.width} ${screen.height}`" aria-hidden="true">
        <path
            :d="dim"
            fill-rule="evenodd"
            :class="cn(spotlight === 'dim' ? 'pointer-events-auto' : 'fill-transparent', spotlight === 'dim' && (blurs ? 'fill-black/40 dark:fill-black/55' : 'fill-black/55 dark:fill-black/65'))"
        />
        <path
            v-if="hole"
            :d="ring"
            fill="none"
            stroke-width="1.5"
            :class="cn(spotlight === 'dim' ? 'stroke-transparent dark:stroke-white/30' : 'stroke-primary-ink')"
        />
        <rect v-if="hole && !interactive" :x="hole.x" :y="hole.y" :width="hole.width" :height="hole.height" fill="transparent" class="pointer-events-auto" />
    </svg>
</template>
