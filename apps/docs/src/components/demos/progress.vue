<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-8">
        <XProgress :value="64" label="Uploading contract.pdf" />
        <XProgress active :value="40" label="Importing customers" />
        <XProgress tone="success" size="sm" :value="100" label="Finished" />
        <XProgress tone="danger" size="sm" :value="92" label="Storage used" />
    </div>
</template>
