<script setup lang="ts">
import { ArrowUpRight } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-3">
        <XButton block>Continue</XButton>
        <XButton as-child block scheme="outline" severity="secondary">
            <a href="/pricing">View pricing <ArrowUpRight class="size-4" :stroke-width="1.5" /></a>
        </XButton>
    </div>
</template>
