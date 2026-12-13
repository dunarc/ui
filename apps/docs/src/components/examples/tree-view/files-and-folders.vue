<script setup lang="ts">
import { ref } from 'vue';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';

const selected = ref<XTreeId | null>('resources/js/pages/Invoices.vue');
const expanded = ref<XTreeId[]>(['resources', 'resources/js', 'resources/js/pages']);

const files: XTreeItem[] = [
    {
        id: 'resources',
        label: 'resources',
        children: [
            {
                id: 'resources/js',
                label: 'js',
                children: [
                    {
                        id: 'resources/js/pages',
                        label: 'pages',
                        children: [
                            { id: 'resources/js/pages/Invoices.vue', label: 'Invoices.vue' },
                            { id: 'resources/js/pages/Customers.vue', label: 'Customers.vue' },
                        ],
                    },
                    { id: 'resources/js/app.ts', label: 'app.ts' },
                ],
            },
            { id: 'resources/images', label: 'images', children: [{ id: 'resources/images/logo.png', label: 'logo.png' }] },
        ],
    },
    { id: 'reports', label: 'reports', children: [{ id: 'reports/march.pdf', label: 'march.pdf' }, { id: 'reports/sales.csv', label: 'sales.csv' }] },
    { id: 'package.json', label: 'package.json' },
    { id: 'README.md', label: 'README.md' },
];
</script>

<template>
    <XTreeView v-model="selected" v-model:expanded="expanded" :items="files" label="Files" class="w-full max-w-xs" />
</template>
