<script setup lang="ts">
import { Check } from '@dunarc/icons';

defineProps<{ features: string[] }>();
</script>

<template>
    <ul class="mt-6.5 grid gap-2.75 border-t border-border pt-6 text-[0.9375rem]">
        <li v-for="feature in features" :key="feature" class="flex items-start gap-2.75"><Check class="mt-0.75 size-4 shrink-0" :stroke-width="1.75" aria-hidden="true" />{{ feature }}</li>
    </ul>
</template>
