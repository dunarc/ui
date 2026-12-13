<script setup lang="ts">
import { XTreeView, type XTreeItem } from '@/components/x/tree-view';

const folders: XTreeItem[] = [
    { id: 'receipts-2026', label: 'Receipts 2026', hasChildren: true },
    { id: 'receipts-2025', label: 'Receipts 2025', hasChildren: true },
];

/** Stands in for a request, such as fetch(`/api/folders/${folder.id}`). */
async function load(folder: XTreeItem): Promise<XTreeItem[]> {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    return ['January', 'February', 'March'].map((month) => ({ id: `${folder.id}/${month}`, label: `${month}.pdf` }));
}
</script>

<template>
    <XTreeView :items="folders" :load="load" label="Receipts" class="w-full max-w-xs" />
</template>
