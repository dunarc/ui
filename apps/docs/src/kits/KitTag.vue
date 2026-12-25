<script setup lang="ts">
import BrandLogo from '../site/BrandLogo.vue';
import type { Brand } from '../site/brandLogos';

defineProps<{ label: string }>();

/** Parts of the stack that have a logo, and what a kit takes payments with. */
const logos: Record<string, Brand[]> = { Laravel: ['laravel'], Vue: ['vue'], Payments: ['stripe', 'paddle'] };
</script>

<template>
    <span class="inline-flex items-center gap-1.5 rounded-pill border border-border px-2.5 py-0.75 text-[0.8125rem] text-muted-foreground">
        <BrandLogo v-for="logo in logos[label]" :key="logo" :name="logo" :tile="label === 'Payments'" :class="label === 'Payments' ? 'size-4.5' : 'size-3.5'" />{{ label }}
    </span>
</template>
