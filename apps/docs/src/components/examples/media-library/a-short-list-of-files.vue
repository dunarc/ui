<script setup lang="ts">
import { XMediaFileList } from '@/components/x/media-library';
import { sampleFiles } from './library';

const latest = sampleFiles.slice(-3).reverse();
</script>

<template>
    <section class="w-full max-w-sm overflow-hidden rounded-card border border-card-border bg-card">
        <h2 class="px-4 pt-3.5 pb-2.5 text-[0.8125rem] font-medium text-muted-foreground">Files</h2>
        <XMediaFileList :files="latest" class="border-t border-border" />
    </section>
</template>
