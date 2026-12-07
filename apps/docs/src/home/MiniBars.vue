<script setup lang="ts">
const heights = [44, 58, 50, 72, 64, 86, 78, 100];
</script>

<template>
    <div class="flex h-27.5 items-end gap-2" aria-hidden="true">
        <span v-for="height in heights" :key="height" class="flex flex-1 flex-col gap-0.5" :style="{ height: `${height}%` }"><span class="flex-1 rounded-t-[4px] bg-chart-4" /><span class="flex-3 bg-chart-1" /></span>
    </div>
</template>
