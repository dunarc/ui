<script setup lang="ts">
import AppBrand from '@/components/AppBrand.vue';
import AuthFooter from '@/components/auth/AuthFooter.vue';
import AuthShowcase from '@/components/auth/AuthShowcase.vue';
import { provideAuthAlign } from '@/components/auth/context';

/* The form on the left, the artwork on the right. Phones show the form alone. */
provideAuthAlign('start');
</script>

<template>
    <div class="flex min-h-svh bg-card text-foreground">
        <div
            class="flex w-full flex-col px-5 pt-7 pb-8 sm:px-10 sm:pt-8 lg:w-[44%]"
        >
            <AppBrand href="/" size="lg" class="self-start" />
            <main class="flex flex-1 items-center justify-center py-12">
                <div class="flex w-full max-w-100 flex-col gap-6">
                    <slot />
                </div>
            </main>
            <AuthFooter class="hidden justify-between lg:flex" />
        </div>
        <div class="sticky top-0 hidden h-svh flex-1 p-3 lg:block">
            <AuthShowcase class="h-full rounded-3xl" />
        </div>
    </div>
</template>
