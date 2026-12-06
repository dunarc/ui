<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';

/** A small native select, which phones open as their own wheel or list. */
const model = defineModel<string | number>({ required: true });

defineProps<{ label: string; options: { value: string | number; label: string }[] }>();
</script>

<template>
    <span class="relative inline-flex">
        <select
            v-model="model"
            :aria-label="label"
            class="h-9 cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-2.5 text-base tabular-nums outline-none hover:border-border-strong focus-visible:border-ring md:text-sm"
        >
            <option v-if="model === ''" value="" disabled>--</option>
            <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" :stroke-width="1.5" />
    </span>
</template>
