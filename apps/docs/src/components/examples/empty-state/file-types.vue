<script setup lang="ts">
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="grid w-full grid-cols-2 sm:grid-cols-3">
        <XEmptyState variant="compact" file="pdf" title="No receipts" />
        <XEmptyState variant="compact" file="xls" file-variant="outline" title="No price lists" />
        <XEmptyState variant="compact" file="zip" file-variant="gray" title="No backups" />
        <XEmptyState variant="compact" file="folder" title="No folders" />
        <XEmptyState variant="compact" file="image" file-variant="outline" title="No photos" />
        <XEmptyState variant="compact" file="audio" file-variant="gray" title="No recordings" />
    </div>
</template>
