<script setup lang="ts">
import LicencePass from './LicencePass.vue';

/** One pass for a developer. A team's five open like a hand of cards. */
defineProps<{ open: boolean }>();

// The middle pass comes last, so it lies on top.
const passes = [-26, 26, -13, 13, 0];
</script>

<template>
    <div :class="['relative h-98 w-69 transition-[scale] duration-700 motion-reduce:transition-none', open ? 'scale-[0.56] md:scale-70' : 'scale-84 md:scale-100']">
        <div v-for="angle in passes" :key="angle" class="pass absolute inset-0" :style="{ rotate: `${open ? angle : -7}deg`, opacity: open || angle === 0 ? 1 : 0 }"><LicencePass /></div>
    </div>
</template>

<style scoped>
.pass {
    transform-origin: 50% 118%;
    transition:
        rotate 700ms cubic-bezier(0.2, 0.9, 0.25, 1.1),
        opacity 400ms;
}

@media (prefers-reduced-motion: reduce) {
    .pass {
        transition: none;
    }
}
</style>
