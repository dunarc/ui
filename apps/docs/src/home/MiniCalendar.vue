<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
</script>

<template>
    <div class="flex flex-col gap-3.5">
        <div class="flex items-center justify-between text-[0.9375rem] font-semibold">December 2026<ChevronDown class="size-4 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" /></div>
        <div class="grid grid-cols-7 gap-0.75 text-xs text-foreground/80">
            <span v-for="day in 31" :key="day" :class="['flex h-7.5 items-center justify-center rounded-[0.5625rem]', day === 1 && 'col-start-2', day === 7 && 'bg-primary font-semibold text-primary-foreground']">{{ day }}</span>
        </div>
    </div>
</template>
