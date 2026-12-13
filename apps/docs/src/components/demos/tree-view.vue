<script setup lang="ts">
import { FilePlus, FolderPlus } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';

const files: XTreeItem[] = [
    {
        id: 'app',
        label: 'app',
        children: [
            {
                id: 'app/Http',
                label: 'Http',
                children: [
                    {
                        id: 'app/Http/Controllers',
                        label: 'Controllers',
                        children: [
                            { id: 'app/Http/Controllers/InvoiceController.php', label: 'InvoiceController.php' },
                            { id: 'app/Http/Controllers/CustomerController.php', label: 'CustomerController.php' },
                        ],
                    },
                    { id: 'app/Http/Middleware', label: 'Middleware', children: [{ id: 'app/Http/Middleware/HandleInertiaRequests.php', label: 'HandleInertiaRequests.php' }] },
                ],
            },
            {
                id: 'app/Models',
                label: 'Models',
                children: [
                    { id: 'app/Models/Invoice.php', label: 'Invoice.php' },
                    { id: 'app/Models/Customer.php', label: 'Customer.php' },
                ],
            },
        ],
    },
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
                    { id: 'resources/js/components', label: 'components', children: [{ id: 'resources/js/components/InvoiceTable.vue', label: 'InvoiceTable.vue' }] },
                ],
            },
        ],
    },
    { id: 'routes', label: 'routes', children: [{ id: 'routes/web.php', label: 'web.php' }] },
    { id: '.env.example', label: '.env.example' },
    { id: 'composer.json', label: 'composer.json' },
    { id: 'package.json', label: 'package.json' },
    { id: 'README.md', label: 'README.md' },
];

const changed = ['app/Http/Controllers/CustomerController.php'];

const selected = ref<XTreeId | null>('app/Http/Controllers/InvoiceController.php');
const expanded = ref<XTreeId[]>(['app', 'app/Http', 'app/Http/Controllers', 'resources', 'resources/js', 'resources/js/pages']);
const opened = ref('app/Http/Controllers/InvoiceController.php');

const path = computed(() => opened.value.split('/'));
</script>

<template>
    <div class="flex h-96 w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-sm">
        <div class="flex w-64 shrink-0 flex-col border-r border-border">
            <div class="flex h-10 items-center gap-1 border-b border-border pr-1.5 pl-3">
                <span class="flex-1 text-xs font-semibold tracking-wide text-muted-foreground">INVOICE-APP</span>
                <XButton icon size="xs" scheme="ghost" severity="neutral" aria-label="New file"><FilePlus class="size-4" /></XButton>
                <XButton icon size="xs" scheme="ghost" severity="neutral" aria-label="New folder"><FolderPlus class="size-4" /></XButton>
            </div>
            <XTreeView v-model="selected" v-model:expanded="expanded" :items="files" label="Files" class="min-h-0 flex-1 overflow-y-auto p-1.5" @open="opened = String($event.id)">
                <template #end="{ item }">
                    <span v-if="changed.includes(String(item.id))" class="size-1.5 shrink-0 rounded-full bg-warning"><span class="sr-only">Changed</span></span>
                </template>
            </XTreeView>
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
            <div class="flex h-10 items-center border-b border-border px-4 font-medium">{{ path.at(-1) }}</div>
            <p class="truncate px-4 py-2 text-xs text-muted-foreground">
                <template v-for="(part, index) in path" :key="index">
                    <span v-if="index" aria-hidden="true"> › </span>
                    <span :class="index === path.length - 1 && 'text-foreground'">{{ part }}</span>
                </template>
            </p>
            <pre class="min-h-0 flex-1 overflow-hidden px-4 py-2 whitespace-pre-wrap font-mono text-xs leading-6 text-muted-foreground">Opened {{ opened }}

Click a file in the tree, or press Enter
on it, to open it here.</pre>
        </div>
    </div>
</template>
