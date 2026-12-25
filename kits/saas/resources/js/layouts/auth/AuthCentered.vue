<script setup lang="ts">
import AppBrand from '@/components/AppBrand.vue';
import AuthFooter from '@/components/auth/AuthFooter.vue';
import { provideAuthAlign } from '@/components/auth/context';
import { XDotGrid } from '@/components/x/dot-grid';

/* The form alone in the middle of the page. */
provideAuthAlign('center');
</script>

<template>
    <div
        class="relative isolate flex min-h-svh flex-col items-center bg-background px-5 pt-7 pb-8 text-foreground sm:px-10"
    >
        <div
            class="absolute inset-0 -z-10 bg-[radial-gradient(50%_42%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_16%,transparent),transparent_75%)]"
            aria-hidden="true"
        />
        <XDotGrid :gap="22" fade="top" />
        <main
            class="flex w-full flex-1 flex-col items-center justify-center gap-8 py-12"
        >
            <AppBrand href="/" size="lg" />
            <div class="flex w-full max-w-100 flex-col gap-6">
                <slot />
            </div>
        </main>
        <AuthFooter class="justify-center" />
    </div>
</template>
