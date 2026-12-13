<script setup lang="ts">
import { ArrowDown } from '@dunarc/icons';
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <XSpinningText text="SCROLL TO SEE MORE • SCROLL TO SEE MORE •" :radius="7" pause-on-hover class="text-xs font-semibold text-muted-foreground">
        <a href="#plans" aria-label="See the plans" class="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <ArrowDown class="size-5" />
        </a>
    </XSpinningText>
</template>
