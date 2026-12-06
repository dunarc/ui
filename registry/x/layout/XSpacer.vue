<script setup lang="ts">
withDefaults(
    defineProps<{
        height?: string;
        /** Below 1024px. Defaults to `height`. */
        tablet?: string;
        /** Below 640px. Defaults to `tablet`. */
        mobile?: string;
    }>(),
    { height: '3rem' },
);
</script>

<template>
    <div
        aria-hidden="true"
        class="x-spacer h-(--x-mobile) w-full shrink-0 sm:h-(--x-tablet) lg:h-(--x-height)"
        :style="{ '--x-height': height, '--x-tablet': tablet ?? height, '--x-mobile': mobile ?? tablet ?? height }"
    />
</template>
