# XContextMenu

A menu of actions that opens where you right-click. On phones a long press opens it.

The items are the same ones XDropdownMenu uses, so anything you know from there works here too.

```vue
<script setup lang="ts">
import { Pencil, Trash2 } from '@lucide/vue';
import { XContextMenu } from '@/components/x/context-menu';
import { XDropdownMenuItem, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';
</script>

<template>
    <XContextMenu>
        <template #trigger><InvoiceCard :invoice="invoice" /></template>
        <XDropdownMenuItem :icon="Pencil" href="/invoices/12/edit">Edit</XDropdownMenuItem>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="Trash2" danger @select="remove">Delete</XDropdownMenuItem>
    </XContextMenu>
</template>
```

Put the element people should right-click in the `trigger` slot.

## Submenus and choices

You can use submenus, checkboxes, radio choices, headings and shortcuts, just like in a dropdown.

```html
<XContextMenu>
    <template #trigger>
        <XCard tabindex="0" class="w-64 text-center outline-ring">Right-click here</XCard>
    </template>
    <XDropdownMenuItem :icon="Copy" shortcut="⌘C">Copy</XDropdownMenuItem>
    <XDropdownMenuSub label="Share" :icon="Share2">
        <XDropdownMenuItem>Email</XDropdownMenuItem>
        <XDropdownMenuItem>Copy link</XDropdownMenuItem>
    </XDropdownMenuSub>
    <XDropdownMenuSeparator />
    <XDropdownMenuCheckbox v-model="grid">Show grid</XDropdownMenuCheckbox>
    <XDropdownMenuSeparator />
    <XDropdownMenuLabel>Sort by</XDropdownMenuLabel>
    <XDropdownMenuRadio v-model="sort" label="Sort by" :options="sorts" />
</XContextMenu>
```

## List rows

Wrap each row in its own menu, so every action already has the right record. The menu isn't created until it opens, so this stays fast in long lists.

```html
<div class="flex w-full max-w-xs flex-col gap-4">
    <ul class="divide-y divide-border rounded-lg border border-border bg-card text-sm">
        <XContextMenu v-for="person in people" :key="person.name">
            <template #trigger>
                <li class="flex justify-between px-4 py-3 data-[state=open]:bg-muted">
                    {{ person.name }}<span class="text-muted-foreground">{{ person.role }}</span>
                </li>
            </template>
            <XDropdownMenuItem @select="result = `Message to ${person.name}`">Send message</XDropdownMenuItem>
            <XDropdownMenuItem @select="result = `Role of ${person.name}`">Change role</XDropdownMenuItem>
            <XDropdownMenuSeparator />
            <XDropdownMenuItem danger @select="result = `Remove ${person.name}`">Remove</XDropdownMenuItem>
        </XContextMenu>
    </ul>
    <p role="status" class="text-center text-sm text-muted-foreground">{{ result }}</p>
</div>
```

## Sharing items with a dropdown

Many people never think to right-click, and Mac keyboards have no key for it. Always offer the same actions behind a button as well. To avoid writing them twice, move the items into their own component:

```vue
<!-- InvoiceActions.vue -->
<template>
    <XDropdownMenuItem :icon="Pencil">Edit</XDropdownMenuItem>
    <XDropdownMenuItem :icon="Trash2" danger>Delete</XDropdownMenuItem>
</template>
```

Then use it in both menus:

```html
<XContextMenu>
    <template #trigger>
        <XCard>
            <XDropdownMenu>
                <template #trigger><XButton severity="secondary">Actions</XButton></template>
                <InvoiceActions />
            </XDropdownMenu>
        </XCard>
    </template>
    <InvoiceActions />
</XContextMenu>
```

## Whole page

To replace the browser menu on a whole page, wrap the outermost element. Any context menu inside it still opens its own items.

```html
<XContextMenu>
    <template #trigger><main class="min-h-dvh"><slot /></main></template>
    <XDropdownMenuItem>New invoice</XDropdownMenuItem>
</XContextMenu>
```

## Confirming a delete

It's easy to hit the wrong item in a small menu. Ask with useXConfirm before you delete anything:

```ts
const confirm = useXConfirm();

const remove = () =>
    confirm.require({
        title: 'Delete this invoice?',
        confirmLabel: 'Delete invoice',
        onConfirm: deleteInvoice,
    });
```

```html
<XDropdownMenuItem :icon="Trash2" danger @select="remove">Delete</XDropdownMenuItem>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `disabled` | Gives the browser's own menu back | `false` |
| `v-model:open` | Read whether it is open, or close it | `false` |
| `class` | Classes for the menu, such as `w-56` | |

The items and their props are on the page of XDropdownMenu.

## Slots

| Slot | Purpose |
| --- | --- |
| `trigger` | One element to right-click. It gets `data-state="open"` while the menu is open |
| `default` | The items |

## Keyboard

| Key | What it does |
| --- | --- |
| `Shift` + `F10`, `Menu` | Open it, when something inside the area has the focus |
| `Down`, `Up` | Move through the items |
| `Right`, `Left` | Open and close a submenu |
| `Home`, `End` | First and last item |
| `Enter`, `Space` | Choose the item |
| `Esc` | Closes it |
