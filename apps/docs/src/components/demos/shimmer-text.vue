<script setup lang="ts">
import { ArrowRight } from '@dunarc/icons';
import { ref } from 'vue';
import { XShimmerText } from '@/components/x/shimmer-text';
import { XSwitch } from '@/components/x/switch';

const working = ref(true);
</script>

<template>
    <div class="flex flex-col items-center gap-10">
        <div class="flex flex-col items-center gap-4">
            <p class="text-lg font-medium">
                <XShimmerText :active="working">{{ working ? 'Thinking about your question…' : 'Here is what I found.' }}</XShimmerText>
            </p>
            <XSwitch v-model="working" label="Still working" />
        </div>
        <a href="#shiny" class="group inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-4 py-1.5 text-sm transition-colors hover:bg-accent">
            <XShimmerText variant="shiny">Introducing reports</XShimmerText>
            <ArrowRight class="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </a>
        <XShimmerText variant="gradient" as="p" class="text-3xl font-semibold tracking-tight">Paid on time, every time</XShimmerText>
    </div>
</template>
