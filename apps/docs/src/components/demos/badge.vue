<script setup lang="ts">
import { XBadge } from '@/components/x/badge';

const tones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;
</script>

<template>
    <div class="flex flex-col items-center gap-5">
        <div v-for="variant in ['soft', 'solid', 'outline'] as const" :key="variant" class="flex flex-wrap justify-center gap-2">
            <XBadge v-for="tone in tones" :key="tone" :tone="tone" :variant="variant">{{ tone }}</XBadge>
        </div>
    </div>
</template>
