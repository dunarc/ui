# XSelectionBar, XSelectionBarAction

A bar that floats at the bottom of the screen while items are selected, with what can be done to all of them at once: archive, move, delete.

```vue
<script setup lang="ts">
import { Archive, Trash } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

const selected = ref<number[]>([]);

function archive() {
    router.post('/projects/archive', { ids: selected.value }, { onSuccess: () => (selected.value = []) });
}
</script>

<template>
    <XSelectionBar :count="selected.length" label="Selected projects" @clear="selected = []">
        <XSelectionBarAction :icon="Archive" @click="archive">Archive</XSelectionBarAction>
        <XSelectionBarAction :icon="Trash" danger @click="destroy">Delete</XSelectionBarAction>
    </XSelectionBar>
</template>
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `count` | How many items are selected. The bar shows while it is more than 0 | |
| `label` | Names the bar for screen readers, such as "Selected projects" | `Selected items` |
| `total` | Every item that could be selected. While fewer are, the bar offers to select them all | |
| `position` | `fixed` floats at the bottom of the window. `sticky` floats at the bottom of the list it comes after | `fixed` |

`clear` fires when the close button is pressed, or Escape inside the bar, and `select-all` when "Select all" is pressed. The bar only shows the count; keep the selected items yourself and empty them on `clear`.

XSelectionBarAction is a button made for the dark bar. It takes an `icon`, `danger` for a red one such as Delete, `loading` and `disabled`. On phones its label hides and only the icon shows, so give each action an icon.

## In a table

XTable already selects rows. Give it `selection-bar` and its `bulk-actions` slot goes into this bar instead of the strip above the rows. Turn it on for every table with `table.selectionBar` in `config.ts`.

```vue
<script setup lang="ts">
import { Archive, Send } from '@dunarc/icons';
import { XSelectionBarAction } from '@/components/x/selection-bar';
import { useXTable, XTable } from '@/components/x/table';

type Invoice = { id: number; number: string; customer: string };

const invoices: Invoice[] = [
    { id: 1, number: 'INV-1042', customer: 'Brightlane' },
    { id: 2, number: 'INV-1043', customer: 'Kola Foods' },
    { id: 3, number: 'INV-1044', customer: 'Northwind' },
];

const table = useXTable<Invoice>({
    id: 'selection-bar-invoices',
    columns: [
        { key: 'number', label: 'Invoice' },
        { key: 'customer', label: 'Customer' },
    ],
    selectable: true,
    search: false,
    pagination: false,
});
</script>

<template>
    <XTable :table="table" :rows="invoices" title="Invoices" item-label="invoices" selection-bar>
        <template #bulk-actions="{ clear }">
            <XSelectionBarAction :icon="Send" @click="clear">Send</XSelectionBarAction>
            <XSelectionBarAction :icon="Archive" @click="clear">Archive</XSelectionBarAction>
        </template>
    </XTable>
</template>
```

## Menus in the bar

An action can open a menu, such as a status to give every selected item. Put the action in the menu's `trigger` slot.

```vue
<script setup lang="ts">
import { CircleDot, Trash } from '@dunarc/icons';
import { ref } from 'vue';
import { XCheckbox } from '@/components/x/checkbox';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

const tasks = ref([
    { id: 1, title: 'Call the bank', status: 'To do' },
    { id: 2, title: 'Send the March invoices', status: 'To do' },
    { id: 3, title: 'Renew the domain', status: 'Done' },
]);
const selected = ref<number[]>([1, 2]);

function toggle(id: number) {
    selected.value = selected.value.includes(id) ? selected.value.filter((item) => item !== id) : [...selected.value, id];
}

function setStatus(status: string) {
    tasks.value = tasks.value.map((task) => (selected.value.includes(task.id) ? { ...task, status } : task));
    selected.value = [];
}

function remove() {
    tasks.value = tasks.value.filter((task) => !selected.value.includes(task.id));
    selected.value = [];
}
</script>

<template>
    <div class="w-full max-w-md">
        <ul class="divide-y divide-border rounded-card border border-border">
            <li v-for="task in tasks" :key="task.id" class="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <XCheckbox :model-value="selected.includes(task.id)" :label="task.title" @update:model-value="toggle(task.id)" />
                <span class="text-muted-foreground">{{ task.status }}</span>
            </li>
        </ul>

        <XSelectionBar :count="selected.length" label="Selected tasks" position="sticky" class="mt-16" @clear="selected = []">
            <XDropdownMenu side="top">
                <template #trigger><XSelectionBarAction :icon="CircleDot">Status</XSelectionBarAction></template>
                <XDropdownMenuItem v-for="status in ['To do', 'In progress', 'Done']" :key="status" @select="setStatus(status)">{{ status }}</XDropdownMenuItem>
            </XDropdownMenu>
            <XSelectionBarAction :icon="Trash" danger @click="remove">Delete</XSelectionBarAction>
        </XSelectionBar>
    </div>
</template>
```

## Select every item

A list that shows one page at a time can still act on every item. Pass the full number as `total` and the bar offers "Select all", until everything is selected. What "all" means is up to you: usually every item that matches the search, kept as a flag rather than a list of ids.

```vue
<script setup lang="ts">
import { Download } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XCheckbox } from '@/components/x/checkbox';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

const total = 248;
const page = ['Ada Okafor', 'Tunde Bello', 'Chioma Eze', 'Femi Adewale'];
const picked = ref<string[]>(['Ada Okafor', 'Chioma Eze']);
const everyone = ref(false);
const count = computed(() => (everyone.value ? total : picked.value.length));

function toggle(name: string) {
    picked.value = picked.value.includes(name) ? picked.value.filter((item) => item !== name) : [...picked.value, name];
}

function clear() {
    picked.value = [];
    everyone.value = false;
}
</script>

<template>
    <div class="w-full max-w-md">
        <ul class="divide-y divide-border rounded-card border border-border">
            <li v-for="name in page" :key="name" class="px-4 py-3">
                <XCheckbox :model-value="everyone || picked.includes(name)" :label="name" :disabled="everyone" @update:model-value="toggle(name)" />
            </li>
        </ul>
        <p class="mt-2 text-xs text-muted-foreground">Showing 4 of {{ total }} customers</p>

        <XSelectionBar :count="count" :total="total" label="Selected customers" position="sticky" class="mt-16" @clear="clear" @select-all="everyone = true">
            <XSelectionBarAction :icon="Download">Export</XSelectionBarAction>
        </XSelectionBar>
    </div>
</template>
```

## Accessibility

The bar is a toolbar named by `label`. Tab goes into it once, the arrow keys move between its buttons, and Escape empties the selection. When the bar goes away while it has focus, focus goes back to where it was before, such as the last checkbox ticked. Screen readers hear the count each time it changes, such as "3 selected".

## Motion

The bar rises into place when the first item is selected and sinks away when the selection is emptied, and the count pops when it changes. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. See [Project settings](/docs/settings#motion).
