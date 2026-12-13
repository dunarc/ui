<script setup lang="ts">
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare play-once :duration="500" as="button" type="button" class="block w-64 border border-border bg-card p-6 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <span class="block font-semibold">Read the release notes</span>
        <span class="block text-sm text-muted-foreground">One sweep as you arrive</span>
    </XGlare>
</template>
