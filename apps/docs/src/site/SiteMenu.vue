<script setup lang="ts">
import { ArrowRight } from '@dunarc/icons';
import { focusClass } from '@/components/x/lib/control';
import { components } from './catalog';
import ProductCard from './ProductCard.vue';
import ProductIcons from './ProductIcons.vue';
import ProductLink from './ProductLink.vue';
import ProductRow from './ProductRow.vue';
import { latest, products } from './products';
import ProductScreen from './ProductScreen.vue';
import ProductWall from './ProductWall.vue';
</script>

<!-- The large menu under "Products". -->
<template>
    <div class="grid grid-cols-12 gap-2.5 rounded-[1.75rem] border border-border bg-card p-3 shadow-menu">
        <ProductCard menu class="col-span-12 lg:col-span-5" title="Components" :count="components.length" text="Forms, tables, charts, chat and more" href="/components"><ProductWall class="max-lg:zoom-140" /></ProductCard>
        <ProductCard menu is-new class="col-span-7 lg:col-span-4" title="Starter kits" text="A whole app, ready to change" href="/starter-kits"><ProductScreen /></ProductCard>
        <ProductCard menu class="col-span-5 lg:col-span-3" v-bind="products.icons"><ProductIcons /></ProductCard>
        <ProductRow v-for="product in [products.create, products.mcp, products.skills]" :key="product.href" menu class="col-span-4" :product="product" />
        <ProductLink menu :href="latest.href" :class="['group col-span-12 flex min-h-12 items-center gap-3 rounded-[1.125rem] border border-border px-4 text-sm transition-colors hover:bg-muted', focusClass]">
            <span class="rounded-pill bg-muted px-2 py-0.5 text-xs font-medium transition-colors group-hover:bg-foreground/8">Just added</span>
            <span class="flex-1">{{ latest.text }}</span>
            <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.75" :stroke-width="1.5" aria-hidden="true" />
        </ProductLink>
    </div>
</template>
