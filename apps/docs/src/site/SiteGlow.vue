<script setup lang="ts">
/** Soft diagonal bands of light that drift behind a section. Its parent sets the size. `still` keeps them in place, for a part that has its own motion. The browser skips it while it is off the screen. */
withDefaults(defineProps<{ bands: { left: number; width: number; opacity: number }[]; blur?: number; still?: boolean }>(), { blur: 90 });

const speeds = ['17s', '23s', '29s'];
</script>

<template>
    <div class="pointer-events-none absolute -z-10 overflow-hidden [content-visibility:auto]" aria-hidden="true">
        <div
            v-for="(band, index) in bands"
            :key="index"
            :class="['absolute -top-1/4 h-3/2', !still && 'animate-drift']"
            :style="{ left: `${band.left}%`, width: `${band.width}%`, opacity: band.opacity, filter: `blur(${blur}px)`, transform: 'skewX(-27deg)', animationDuration: speeds[index % 3], animationDirection: index % 2 ? 'alternate-reverse' : 'alternate' }"
        >
            <!-- A masked plain colour, because gradients cannot fade from one colour to the next. -->
            <div class="size-full bg-(--glow) transition-colors duration-700 mask-[linear-gradient(90deg,transparent,#000_62%,transparent)]" />
        </div>
    </div>
</template>
