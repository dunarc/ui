<script setup lang="ts">
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-4">
        <XGlare color="var(--chart-3)" :opacity="0.5" :angle="-30" :size="280" class="w-56 border border-border bg-card p-6">
            <p class="font-semibold">A coloured glare</p>
            <p class="text-sm text-muted-foreground">Stronger, flatter and wider</p>
        </XGlare>
        <XGlare color="#fff" :opacity="0.5" class="w-56 bg-neutral-950 p-6 text-white">
            <p class="font-semibold">White on black</p>
            <p class="text-sm text-white/70">In both modes</p>
        </XGlare>
    </div>
</template>
