<script setup lang="ts">
import SiteFooter from './site/SiteFooter.vue';
import SiteHeader from './site/SiteHeader.vue';
import SiteSearch from './site/SiteSearch.vue';
</script>

<template>
    <div class="relative isolate flex min-h-dvh flex-col overflow-x-clip">
        <a href="#main" class="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3">Skip to content</a>
        <SiteHeader />
        <main id="main" tabindex="-1" class="flex-1 outline-none"><RouterView /></main>
        <SiteFooter />
        <SiteSearch />
    </div>
</template>
