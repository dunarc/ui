<script setup lang="ts">
import { Sparkles } from '@dunarc/icons';

defineProps<{ name: string }>();
</script>

<template>
    <span v-if="name === 'ai-summary'" class="flex w-4/5 flex-col gap-2 rounded-card border border-border bg-card p-4 text-start text-[0.8125rem]">
        <span class="flex items-center gap-2 font-semibold"><Sparkles class="size-4" :stroke-width="1.5" />This week in short</span>
        <span class="text-muted-foreground">Payments are up, and most came from Acme Ltd.</span>
    </span>
    <span v-else-if="name === 'ai-writer'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="flex items-center justify-between font-medium">Description<span class="flex items-center gap-1.5"><Sparkles class="size-3.5" :stroke-width="1.5" />Write with AI</span></span>
        <span class="rounded-lg border border-border bg-card px-3 py-2.5 leading-5"><del class="text-destructive-ink">fast and cheap</del> <ins class="text-success-ink no-underline">at a fair price</ins></span>
    </span>
</template>
