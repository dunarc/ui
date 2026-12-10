<script setup lang="ts">
import type { Component } from 'vue';
import type { XEmptyStateIllustration, XEmptyStateSize } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

defineProps<{ type: XEmptyStateIllustration; icon: Component; size: XEmptyStateSize }>();

const sizeClass = { sm: 'w-30', md: 'w-38', lg: 'w-46' };
const dots = [[16, 26, 5], [144, 14, 4], [150, 44, 6], [12, 92, 6]];
</script>

<!-- Flat shapes in the theme's own greys, so they follow light and dark. -->
<template>
    <span :class="['relative flex shrink-0 justify-center', sizeClass[size]]">
        <svg viewBox="0 0 160 124" class="w-full fill-card stroke-border-strong/70 [stroke-linejoin:round]">
            <g class="fill-muted stroke-none"><circle cx="80" cy="58" r="54" /><circle v-for="[x, y, radius] in dots" :key="x" :cx="x" :cy="y" :r="radius" /></g>
            <template v-if="type === 'cloud'">
                <path d="M44 92a24 24 0 0 1-3-47.800A38 38 0 0 1 112 38a27.500 27.500 0 0 1 5 54Z" />
                <path class="fill-none" d="M41 44.200a24 24 0 0 1 17 5M112 38a27.500 27.500 0 0 0-19 9" />
            </template>
            <template v-else-if="type === 'box'">
                <path d="M80 18 128 38v44L80 104 32 82V38Z" />
                <path class="fill-muted" d="M80 18 128 38 80 60 32 38Z" />
                <path class="fill-none" d="M80 60v44" />
                <path d="M56 28l48 21v14l-12 5.500V54L44 33Z" />
            </template>
            <template v-else-if="type === 'documents'">
                <rect x="32" y="30" width="46" height="60" rx="6" transform="rotate(-12 55 60)" />
                <rect x="82" y="30" width="46" height="60" rx="6" transform="rotate(12 105 60)" />
                <rect x="53" y="18" width="54" height="72" rx="7" />
                <path class="fill-none [stroke-linecap:round] [stroke-width:3]" d="M63 34h22M63 45h34M63 56h34" />
            </template>
            <template v-else>
                <rect x="38" y="20" width="88" height="56" rx="8" transform="rotate(8 82 48)" class="fill-muted" />
                <rect x="32" y="32" width="92" height="58" rx="8" />
                <path class="fill-border stroke-none" d="M32.500 46h91v11h-91Z" />
                <path class="fill-none [stroke-linecap:round] [stroke-width:3]" d="M42 69h16M42 78h10" />
            </template>
        </svg>
        <span class="absolute bottom-0 flex aspect-square w-[30%] items-center justify-center rounded-pill bg-foreground text-background"><XIcon :icon="icon" class="size-1/2" /></span>
    </span>
</template>
