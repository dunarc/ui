# XDropdownMenu

A button that opens a list of actions.

```vue
<script setup lang="ts">
import { Pencil, Trash } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';
</script>

<template>
    <XDropdownMenu>
        <template #trigger><XButton severity="secondary">Actions</XButton></template>
        <XDropdownMenuItem :icon="Pencil" href="/invoices/12/edit">Edit</XDropdownMenuItem>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="Trash" danger @select="remove">Delete</XDropdownMenuItem>
    </XDropdownMenu>
</template>
```

| Component | Use |
| --- | --- |
| `XDropdownMenu` | `side`, `align`, `v-model:open`, and a `trigger` slot |
| `XDropdownMenuItem` | `icon`, `href`, `external` for a new tab, `danger`, `disabled`, `shortcut`, `@select` |
| `XDropdownMenuCheckbox` | On or off with `v-model`. The menu stays open |
| `XDropdownMenuRadio` | One of several `options`, with `v-model` |
| `XDropdownMenuSub` | A nested menu, with `label` and `icon` |
| `XDropdownMenuLabel`, `XDropdownMenuSeparator` | Headings and lines |

Ask before deleting, with useXConfirm. To choose a form value use XSelect.

## Choices with more to say

A radio option can carry a `description` under its label, an `avatar` before it and a `shortcut` after it. Descriptions suit a role menu, where each role says what it allows. Avatars and shortcuts suit a team switcher. Avatars are square unless `shape` says otherwise.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuRadio, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';

const role = ref<'admin' | 'member'>('member');
const roles = [
    { value: 'admin' as const, label: 'Admin', description: 'Invites people, changes roles and edits the team. Sees every project.' },
    { value: 'member' as const, label: 'Member', description: 'Makes projects, and works on the ones the team shares or that they are on.' },
];

const team = ref('halcyon');
const teams = [
    { value: 'halcyon', label: 'Halcyon Studio', description: 'Owner · 8 members', avatar: { name: 'Halcyon Studio' }, shortcut: '⌃1' },
    { value: 'kofi', label: "Kofi's lab", description: 'Member · 3 members', avatar: { name: "Kofi's lab" }, shortcut: '⌃2' },
];
</script>

<template>
    <XDropdownMenu align="start">
        <template #trigger><XButton severity="secondary">Member</XButton></template>
        <XDropdownMenuRadio v-model="role" label="Role" :options="roles" />
        <XDropdownMenuSeparator />
        <XDropdownMenuItem danger>Remove from team…</XDropdownMenuItem>
    </XDropdownMenu>
    <XDropdownMenu align="start">
        <template #trigger><XButton severity="secondary">Switch team</XButton></template>
        <XDropdownMenuRadio v-model="team" label="Your teams" :options="teams" />
    </XDropdownMenu>
</template>
```

## Motion

The menu grows from its button, and the highlight glides between items as the pointer or the arrow keys move. Under a delete item it turns red. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
