<script setup lang="ts">
import { Scissors } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-6">
        <XSeparator variant="dashed" align="end">
            <Scissors class="size-4 -scale-x-100" :stroke-width="1.5" />
        </XSeparator>
        <XSeparator>
            <XButton size="sm" severity="secondary">Show 12 more</XButton>
        </XSeparator>
    </div>
</template>
