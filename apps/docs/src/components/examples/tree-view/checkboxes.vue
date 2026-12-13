<script setup lang="ts">
import { ref } from 'vue';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';

const allowed = ref<XTreeId[]>(['invoices.view', 'invoices.send', 'customers', 'customers.view', 'customers.edit']);
const expanded = ref<XTreeId[]>(['invoices']);

const permissions: XTreeItem[] = [
    {
        id: 'invoices',
        label: 'Invoices',
        children: [
            { id: 'invoices.view', label: 'View' },
            { id: 'invoices.send', label: 'Create and send' },
            { id: 'invoices.delete', label: 'Delete' },
        ],
    },
    {
        id: 'customers',
        label: 'Customers',
        children: [
            { id: 'customers.view', label: 'View' },
            { id: 'customers.edit', label: 'Edit' },
        ],
    },
    { id: 'reports', label: 'Reports', children: [{ id: 'reports.view', label: 'View' }, { id: 'reports.export', label: 'Export' }] },
];

function summary(item: XTreeItem) {
    const ticked = item.children!.filter((child) => allowed.value.includes(child.id)).length;

    return ticked === item.children!.length ? 'All' : ticked ? `${ticked} of ${item.children!.length}` : 'None';
}
</script>

<template>
    <XTreeView v-model="allowed" v-model:expanded="expanded" :items="permissions" label="Permissions" selection="multiple" class="w-full max-w-xs">
        <template #end="{ item }">
            <span v-if="item.children" class="text-xs text-muted-foreground">{{ summary(item) }}</span>
        </template>
    </XTreeView>
</template>
