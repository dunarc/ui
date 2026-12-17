<script setup lang="ts">
import AppBrand from '@/components/AppBrand.vue';
import AuthFooter from '@/components/auth/AuthFooter.vue';
import { provideAuthAlign } from '@/components/auth/context';
import { XLineGrid } from '@/components/x/line-grid';

/* The form on a card in the middle of the page. Phones show the form without the card. */
provideAuthAlign('center');
</script>

<template>
    <div
        class="relative isolate flex min-h-svh flex-col items-center bg-card px-5 pt-7 pb-8 text-foreground sm:bg-background sm:px-10"
    >
        <XLineGrid :size="56" fade="center" class="hidden sm:block" />
        <main
            class="flex w-full flex-1 flex-col items-center justify-center gap-7 py-12"
        >
            <AppBrand href="/" size="lg" />
            <div
                class="flex w-full max-w-115 flex-col gap-6 sm:rounded-card sm:border sm:border-border sm:bg-card sm:p-10"
            >
                <slot />
            </div>
        </main>
        <AuthFooter class="justify-center" />
    </div>
</template>
