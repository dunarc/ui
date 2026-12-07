<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';
</script>

<template>
    <XButton v-tooltip="{ text: 'Opened after half a second', delay: 500 }" severity="secondary">
        Wait for it
    </XButton>
</template>
