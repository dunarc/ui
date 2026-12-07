<script setup lang="ts">
import { XCard } from '@/components/x/card';
import { XScrollArea } from '@/components/x/scroll-area';
</script>

<template>
    <XCard class="w-full max-w-sm" title="Activity" title-as="h3">
        <XScrollArea label="Activity" class="h-56">
            <p v-for="number in 16" :key="number" class="border-t border-border py-3 text-sm">Invoice {{ 1035 - number }} was sent</p>
        </XScrollArea>
    </XCard>
</template>
