<script setup lang="ts">
withDefaults(
    defineProps<{
        height?: string;
        /** 768px to 1024px wide. Each of these defaults to `height`. */
        tabletLandscape?: string;
        tabletPortrait?: string;
        /** Below 768px wide. */
        mobileLandscape?: string;
        mobilePortrait?: string;
    }>(),
    { height: '50px' },
);
</script>

<template>
    <div
        aria-hidden="true"
        class="x-spacer"
        :style="{
            '--x-height': height,
            '--x-tablet-landscape': tabletLandscape ?? height,
            '--x-tablet-portrait': tabletPortrait ?? height,
            '--x-mobile-landscape': mobileLandscape ?? height,
            '--x-mobile-portrait': mobilePortrait ?? height,
        }"
    />
</template>

<style scoped>
.x-spacer {
    flex-shrink: 0;
    width: 100%;
    height: var(--x-height);
}

@media (min-width: 768px) and (max-width: 1024px) {
    .x-spacer {
        height: var(--x-tablet-portrait);
    }
}

@media (min-width: 768px) and (max-width: 1024px) and (orientation: landscape) {
    .x-spacer {
        height: var(--x-tablet-landscape);
    }
}

@media (max-width: 767.98px) {
    .x-spacer {
        height: var(--x-mobile-portrait);
    }
}

@media (max-width: 767.98px) and (orientation: landscape) {
    .x-spacer {
        height: var(--x-mobile-landscape);
    }
}
</style>
