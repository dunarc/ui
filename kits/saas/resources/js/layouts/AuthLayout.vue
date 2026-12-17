<script setup lang="ts">
import AuthCard from './auth/AuthCard.vue';
import AuthCentered from './auth/AuthCentered.vue';
import AuthCover from './auth/AuthCover.vue';
import AuthSplit from './auth/AuthSplit.vue';

/*
 * Only in the kit's own repo, to preview each layout with VITE_AUTH_LAYOUT.
 * A new app gets the layout that was picked in this file's place.
 */
const layouts = {
    split: AuthSplit,
    centered: AuthCentered,
    card: AuthCard,
    cover: AuthCover,
};

const layout =
    layouts[import.meta.env.VITE_AUTH_LAYOUT as keyof typeof layouts] ??
    AuthSplit;
</script>

<template>
    <component :is="layout">
        <slot />
    </component>
</template>
