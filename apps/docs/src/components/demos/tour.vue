<script setup lang="ts">
import { Route } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { useXTour } from '@/components/x/tour';

// The tour itself sits in the docs layout, so it can carry on to the Popover page and back.
const { start } = useXTour();
</script>

<template>
    <div class="flex flex-col items-center gap-2.5 text-center">
        <XButton size="lg" @click="start('docs')"><Route class="size-4.5" :stroke-width="1.5" />Take the tour</XButton>
        <p class="text-sm text-muted-foreground">Esc ends it at any time.</p>
    </div>
</template>
