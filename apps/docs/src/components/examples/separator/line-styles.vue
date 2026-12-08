<script setup lang="ts">
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-6">
        <XSeparator variant="solid" label="Solid" />
        <XSeparator variant="dashed" label="Dashed" />
        <XSeparator variant="dotted" label="Dotted" />
    </div>
</template>
