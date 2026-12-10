<script setup lang="ts">
import type { IconInfo } from './data';

/** Draws an icon from meta.json, so the pages need no component for each of them. Size it with a class. */
defineProps<{ icon: IconInfo; duotone?: boolean; stroke?: number; color?: string }>();
</script>

<!-- The markup is the pack's own drawings, never text from a visitor. -->
<!-- eslint-disable vue/no-v-html -->
<template>
    <svg viewBox="0 0 24 24" fill="none" :stroke="color || 'currentColor'" :stroke-width="stroke ?? 1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g v-if="duotone && icon.tone" :fill="color || 'currentColor'" stroke="none" :style="{ opacity: color ? 0.35 : 'var(--icon-tone-opacity, 0.2)' }" v-html="icon.tone" />
        <g v-html="icon.line" />
    </svg>
</template>
