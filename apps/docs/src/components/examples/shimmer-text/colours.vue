<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-4">
        <XButton><XShimmerText>Generating</XShimmerText></XButton>
        <XShimmerText class="text-lg font-medium text-success-ink">Syncing your bank</XShimmerText>
        <XShimmerText class="text-lg font-medium" style="--x-shimmer-base: var(--muted-foreground); --x-shimmer-glint: var(--primary-ink)">Checking stock</XShimmerText>
    </div>
</template>
