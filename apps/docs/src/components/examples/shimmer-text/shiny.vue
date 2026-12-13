<script setup lang="ts">
import { ArrowRight, Sparkles } from '@dunarc/icons';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <a href="/whats-new" class="group inline-flex items-center gap-2 rounded-full border border-border bg-muted px-4 py-1.5 text-sm transition-colors hover:bg-accent">
        <Sparkles class="size-4 text-primary-ink" />
        <XShimmerText variant="shiny" :shine-width="80">Introducing AI summaries</XShimmerText>
        <ArrowRight class="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </a>
</template>
