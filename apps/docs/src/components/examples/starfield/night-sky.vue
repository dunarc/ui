<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-neutral-950 px-6 text-center text-white">
        <XStarfield />
        <h2 class="text-3xl font-semibold">After hours</h2>
        <p class="max-w-md text-muted-foreground">Orders keep coming in while the shop is closed.</p>
    </section>
</template>
