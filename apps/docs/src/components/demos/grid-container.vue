<script setup lang="ts">
import { XGridContainer } from '@/components/x/grid-container';
</script>

<template>
    <XGridContainer class="w-full" :columns="3" column-gap="16px" row-gap="16px">
        <div v-for="number in 6" :key="number" class="rounded-lg border border-border bg-card p-5 text-center text-sm">{{ number }}</div>
    </XGridContainer>
</template>
