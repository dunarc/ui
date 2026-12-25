<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex w-56 flex-col gap-2.5 rounded-card border border-border p-3.5">
        <div class="flex items-baseline justify-between text-[0.8125rem]">
            <span class="font-medium">Seats</span>
            <span class="font-mono text-muted-foreground">8 / 10</span>
        </div>
        <XProgress variant="blocks" :value="8" :max="10" label="Seats used" />
        <span class="text-[0.8125rem] text-muted-foreground">2 left on Pro</span>
    </div>
</template>
