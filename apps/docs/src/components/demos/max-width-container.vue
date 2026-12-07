<script setup lang="ts">
import { XMaxWidthContainer } from '@/components/x/max-width-container';
</script>

<template>
    <div class="flex w-full flex-col gap-3">
        <XMaxWidthContainer v-for="side in ['left', 'center', 'right'] as const" :key="side" max-width="220px" :alignment="side">
            <div class="rounded-lg border border-border bg-card p-5 text-center text-sm">220px, {{ side }}</div>
        </XMaxWidthContainer>
    </div>
</template>
