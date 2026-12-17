<script setup lang="ts">
import AppBrand from '@/components/AppBrand.vue';
import AuthFooter from '@/components/auth/AuthFooter.vue';
import AuthShowcase from '@/components/auth/AuthShowcase.vue';
import { provideAuthAlign } from '@/components/auth/context';

/* The artwork fills the screen and the form sits on a panel over it. Phones show the form alone. */
provideAuthAlign('start');
</script>

<template>
    <div class="relative min-h-svh bg-card text-foreground lg:bg-transparent">
        <div class="fixed inset-0 hidden lg:block">
            <AuthShowcase class="h-full" />
        </div>
        <div
            class="relative flex min-h-svh flex-col px-5 pt-7 pb-8 sm:px-10 sm:pt-8 lg:fixed lg:inset-y-5 lg:left-5 lg:min-h-0 lg:w-145 lg:overflow-y-auto lg:rounded-[1.625rem] lg:bg-card lg:shadow-menu"
        >
            <AppBrand href="/" size="lg" class="self-start" />
            <main class="flex flex-1 items-center justify-center py-12">
                <div class="flex w-full max-w-100 flex-col gap-6">
                    <slot />
                </div>
            </main>
            <AuthFooter class="hidden justify-between lg:flex" />
        </div>
    </div>
</template>
