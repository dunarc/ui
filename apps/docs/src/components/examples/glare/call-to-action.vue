<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare :opacity="0.25" :duration="700" class="flex w-full max-w-lg flex-col items-center gap-4 bg-primary px-6 py-10 text-center text-primary-foreground">
        <h3 class="text-2xl font-semibold">Ready to launch your shop?</h3>
        <p class="text-sm opacity-80">Set up payments, stock and delivery in one afternoon.</p>
        <div class="flex flex-wrap justify-center gap-2">
            <XButton severity="secondary">Start for free</XButton>
            <XButton scheme="ghost" class="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">Talk to sales</XButton>
        </div>
    </XGlare>
</template>
