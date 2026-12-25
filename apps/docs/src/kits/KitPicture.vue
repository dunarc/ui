<script setup lang="ts">
withDefaults(
    defineProps<{
        /** The file in public/images/kits, without -light.webp or -dark.webp. */
        src: string;
        alt?: string;
        width?: number;
        height?: number;
        /** Always this one. Without it, the picture follows the page. */
        shade?: 'light' | 'dark';
    }>(),
    { alt: '', width: 960, height: 600 },
);
</script>

<!-- The browser skips the hidden one, because it waits for pictures to be seen. -->
<template>
    <img v-if="shade !== 'dark'" :src="`/images/kits/${src}-light.webp`" :alt="alt" :width="width" :height="height" loading="lazy" decoding="async" :class="['h-auto w-full', shade ? 'block' : 'block dark:hidden']" />
    <img v-if="shade !== 'light'" :src="`/images/kits/${src}-dark.webp`" :alt="alt" :width="width" :height="height" loading="lazy" decoding="async" :class="['h-auto w-full', shade ? 'block' : 'hidden dark:block']" />
</template>
