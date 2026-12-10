<script setup lang="ts">
import { TrendingUp } from '@dunarc/icons';
import { XCard } from '@/components/x/card';
import { XEmptyOverlay } from '@/components/x/empty-overlay';
import { XSkeleton } from '@/components/x/skeleton';
</script>

<template>
    <XCard class="w-full max-w-md" title="Sales" title-as="h3">
        <XEmptyOverlay :icon="TrendingUp" title="No sales yet" description="Each sale is added here as it happens.">
            <div class="grid gap-3"><XSkeleton v-for="row in 5" :key="row" shape="block" class="h-10" /></div>
        </XEmptyOverlay>
    </XCard>
</template>
