<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import ProductLink from './ProductLink.vue';
import type { Product } from './products';

defineProps<{ product: Product; menu?: boolean }>();
</script>

<template>
    <ProductLink :href="product.href" :menu="menu" :class="['group flex items-center gap-3.5 rounded-[1.125rem] px-4 py-3.5 transition-colors hover:bg-muted max-lg:gap-3 max-lg:px-3', focusClass]">
        <span class="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-foreground/8"><component :is="product.icon" class="size-5.25" :stroke-width="1.5" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1">
            <span class="flex items-baseline gap-2 text-[0.9375rem] font-semibold tracking-tight">{{ product.title }}<span v-if="product.count" class="text-[0.8125rem] font-normal tracking-normal text-muted-foreground">{{ product.count }}</span></span>
            <span class="block text-sm text-muted-foreground">{{ product.text }}</span>
        </span>
    </ProductLink>
</template>
