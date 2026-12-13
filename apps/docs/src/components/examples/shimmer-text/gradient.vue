<script setup lang="ts">
import { ChevronRight, Rocket } from '@dunarc/icons';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <a href="/whats-new" class="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium">
            <Rocket class="size-4 text-primary-ink" />
            <span class="h-4 w-px bg-border" />
            <XShimmerText variant="gradient">Version 2 is here</XShimmerText>
            <ChevronRight class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </a>
        <XShimmerText variant="gradient" as="h3" color-from="var(--chart-3)" color-to="var(--chart-1)" :speed="2" class="text-4xl font-semibold tracking-tight">
            Fast gradient
        </XShimmerText>
    </div>
</template>
