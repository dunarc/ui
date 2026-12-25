<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex items-center gap-3.5">
        <XProgress variant="ring" :value="72" label="Brand refresh, done" />
        <span class="flex flex-col gap-0.5">
            <span class="text-xs text-muted-foreground">Progress</span>
            <span class="font-mono text-xl font-medium">72%</span>
        </span>
    </div>
</template>
