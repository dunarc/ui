<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XThemeToggle } from '@/components/x/theme-toggle';
</script>

<template>
    <main class="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
        <h1 class="text-4xl font-semibold tracking-tight">Your project is ready</h1>
        <p class="max-w-md text-muted-foreground">Start in src/components/Welcome.vue. Add more components with npx dunarc add.</p>
        <XButton as-child><a href="https://ui.dunarc.com/components">See the components</a></XButton>
        <XThemeToggle />
    </main>
</template>
