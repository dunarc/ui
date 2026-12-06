# XSidebar

The whole dashboard frame: a sidebar that collapses to icons, a top bar, and a menu that slides in on phones.

```vue
<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { LayoutDashboard, Settings, Users } from '@lucide/vue';
import { XAppLogo } from '@/components/x/app-logo';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XSidebar, type XNavGroup } from '@/components/x/sidebar';

const page = usePage();

const groups: XNavGroup[] = [
    { items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }, { label: 'Customers', href: '/customers', icon: Users, badge: 4 }] },
    { label: 'Account', items: [{ label: 'Settings', icon: Settings, children: [{ label: 'Profile', href: '/settings/profile' }, { label: 'Team', href: '/settings/team' }] }] },
];
</script>

<template>
    <XSidebar :groups="groups" :current="page.url">
        <template #logo="{ collapsed }"><XAppLogo v-if="!collapsed" href="/dashboard" /></template>
        <template #header><XBreadcrumb :items="breadcrumbs" /></template>
        <slot />
        <template #footer="{ collapsed }"><AccountMenu :collapsed="collapsed" /></template>
    </XSidebar>
</template>
```

| Prop | Purpose |
| --- | --- |
| `groups` | `{ label?, items }`. Items: `{ label, href?, icon?, badge?, external?, children? }` |
| `current` | The page address. Its link is highlighted, and the menu closes when it changes |
| `v-model:open` | Wide or icons only. Saved in the `sidebar_state` cookie |
| `label` | Names the navigation for screen readers |

Give every top-level item an icon, because it is all that shows when collapsed. `children` go one level deep. Use XSidebar once, in the layout. `useSidebar()` gives `open`, `mobileOpen` and `toggle`. For Laravel to render the saved width, share the cookie and pass it as `open`, as the starter kits do with `sidebarOpen`.
