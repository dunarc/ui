<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XKbd } from '@/components/x/kbd';
import { XTooltip } from '@/components/x/tooltip';
</script>

<template>
    <XTooltip text="Save changes">
        <template #trailing><XKbd>S</XKbd></template>
        <XButton severity="secondary">Save</XButton>
    </XTooltip>
</template>
