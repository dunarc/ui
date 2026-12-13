<script setup lang="ts">
import { ref } from 'vue';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';

const selected = ref<XTreeId | null>(null);
const expanded = ref<XTreeId[]>(['contracts']);
const opened = ref<XTreeItem>();

const files: XTreeItem[] = [
    {
        id: 'contracts',
        label: 'contracts',
        children: [
            { id: 'contracts/acme.pdf', label: 'acme.pdf' },
            { id: 'contracts/globex.pdf', label: 'globex.pdf' },
        ],
    },
    { id: 'notes.md', label: 'notes.md' },
];
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-3">
        <XTreeView v-model="selected" v-model:expanded="expanded" :items="files" label="Files" @open="opened = $event" />
        <p class="text-sm text-muted-foreground">{{ opened ? `Opened ${opened.label}` : 'Nothing open yet.' }}</p>
    </div>
</template>
