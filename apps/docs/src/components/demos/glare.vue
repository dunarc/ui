<script setup lang="ts">
import { Star } from '@dunarc/icons';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-4">
        <XGlare class="flex w-60 flex-col gap-2 bg-primary p-6 text-primary-foreground">
            <Star class="size-5" />
            <p class="font-semibold">Upgrade to Pro</p>
            <p class="text-sm opacity-80">Hover me</p>
        </XGlare>
        <XGlare class="flex w-60 flex-col gap-2 border border-border bg-card p-6">
            <Star class="size-5 text-muted-foreground" />
            <p class="font-semibold">On a card</p>
            <p class="text-sm text-muted-foreground">The light takes the text colour</p>
        </XGlare>
    </div>
</template>
