# XTreeView

Folders and files, or any rows that sit inside other rows, that open and close in place. Built on Reka UI.

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';

defineProps<{ files: XTreeItem[] }>();
const selected = ref<XTreeId | null>(null);

function openFile(file: XTreeItem) {
    router.visit(`/files/${file.id}`);
}
</script>

<template>
    <XTreeView v-model="selected" :items="files" label="Files" @open="openFile" />
</template>
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | The rows, each with an `id` and a `label` | |
| `label` | Names the tree for screen readers, and is required | |
| `v-model` | The selected id, or a list of ids when `selection` is `multiple` | |
| `v-model:expanded` | The ids of the open folders | `[]` |
| `selection` | `single`, or `multiple` for a checkbox on every row | `single` |
| `load` | Fetches the rows of a folder the first time it opens | |
| `disabled` | Turns off every row | `false` |

A row with `children` is a folder, even when the list is empty. A row can also take its own `icon`, `disabled`, and `hasChildren` for a folder whose rows load later. The `end` slot goes after the label and gets the item, for a count or a dot that marks a changed file.

## Files and folders

Folders open and close with a click, and a thin line runs down each level so deep rows are easy to follow. Files get an icon from their extension: code, JSON, text, pictures, spreadsheets and PDFs each look different. Give an item an `icon` to choose your own.

```vue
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
```

## Checkboxes

With `selection="multiple"` every row gets a checkbox and `v-model` holds the ids of the ticked rows. Ticking a folder ticks everything inside it. A folder with only some rows ticked shows a dash, and it fills in once they all are. Clicking a folder's name opens it, and clicking its box ticks it.

```vue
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
```

## Loads when opened

Mark a folder with `hasChildren` and pass `load`, and its rows are fetched the first time it opens, so a big tree starts fast. A small spinner shows while they load. The tree keeps the rows, so closing and opening the folder again does not fetch them twice. If the request fails, the folder closes and the next open tries again.

```vue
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
```

## Open a file

`open` fires when someone clicks a file or presses Enter on it, with the item. Use it to show the file, or to visit its page. Folders open in place, so they do not fire it.

```vue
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
```

## Accessibility

The tree is a list with the `tree` role, and each row says its level, whether it is open, and whether it is selected or ticked. The arrow keys move up and down, Right opens a folder or steps into it, and Left closes it or steps back to its parent. Typing a letter jumps to the next row that starts with it. Enter or Space selects a row, and in a tree with checkboxes it ticks the row. A folder that is loading is marked busy, and screen readers hear "Loading…".

## Motion

Rows slide open below their folder and fold away when it closes, and the chevron turns with them. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. See [Project settings](/docs/settings#motion).
