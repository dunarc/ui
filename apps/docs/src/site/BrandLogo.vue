<script setup lang="ts">
import { computed } from 'vue';
import { brands, type Brand, type BrandLogo } from './brandLogos';

const props = defineProps<{ name: Brand; /** On a rounded tile, in the brand's own colour when it has one. */ tile?: boolean }>();

const logo = computed<BrandLogo>(() => brands[props.name]);
</script>

<!-- The name of the brand is always next to it, so screen readers skip the picture. Set its size with a class. -->
<template>
    <span
        aria-hidden="true"
        :class="['inline-flex shrink-0 items-center justify-center', tile && 'rounded-[28%]', tile && !logo.tile && 'border border-border bg-background']"
        :style="{ backgroundColor: tile ? logo.tile : undefined }"
    >
        <svg :viewBox="logo.viewBox ?? '0 0 24 24'" fill="currentColor" :class="tile ? 'size-[54%]' : 'size-full'">
            <!-- White on a brand's own tile, but never without the tile. -->
            <path v-for="shape in logo.shapes" :key="shape.d" :d="shape.d" :fill="tile || !logo.tile ? shape.fill : logo.tile" />
        </svg>
    </span>
</template>
