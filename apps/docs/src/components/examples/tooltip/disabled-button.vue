<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';
</script>

<template>
    <span v-tooltip="'Add a customer first'" tabindex="0" class="inline-flex rounded-lg outline-ring">
        <XButton disabled>Send invoice</XButton>
    </span>
</template>
