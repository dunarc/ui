<script setup lang="ts">
/** Dashed lines that move along, on a grid of 400 by 300 that stretches to the picture. */
defineProps<{ lines: { path: string; class?: string }[] }>();
</script>

<template>
    <svg class="absolute inset-0 -z-10 size-full text-muted-foreground" viewBox="0 0 400 300" preserveAspectRatio="none" fill="none" stroke-width="1.5">
        <path v-for="line in lines" :key="line.path" :d="line.path" stroke="currentColor" :class="['flow', line.class]" vector-effect="non-scaling-stroke" />
    </svg>
</template>

<style scoped>
.flow {
    stroke-dasharray: 5 6;
    animation: flow 1.4s linear infinite;
}

@keyframes flow {
    to {
        stroke-dashoffset: -22;
    }
}
</style>
