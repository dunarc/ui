<script setup lang="ts">
import { Route } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { useXTour } from '@/components/x/tour';

const { start } = useXTour();
</script>

<!-- Under the intro of the Tour page. The docs tour never starts by itself. -->
<template>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <XButton size="sm" @click="start('docs')"><Route class="size-4" :stroke-width="1.5" />Take the tour</XButton>
        <span class="text-sm text-muted-foreground">About a minute. It visits Popover and comes back.</span>
    </div>
</template>
