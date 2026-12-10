# XSidebar

The whole dashboard frame: a sidebar that collapses to icons, a top bar, and a menu that slides in on phones. The example also uses `app-logo` and `breadcrumb`.

```vue
<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { LayoutDashboard, Settings, Users } from '@dunarc/icons';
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

XSidebar already pads the page, so pages inside it need no padding of their own. The `logo` slot shows on large screens, and the `footer` slot everywhere. In a Laravel starter kit this replaces the content of `layouts/app/AppSidebarLayout.vue`. `AccountMenu` is your own file, because every app signs out differently:

```vue
<!-- add avatar button dropdown-menu -->
<XDropdownMenu side="top" align="start">
    <template #trigger>
        <XButton severity="neutral" scheme="ghost" :icon="collapsed" :block="!collapsed" :class="!collapsed && 'px-2'" :aria-label="`Account menu for ${user.name}`">
            <XAvatar decorative size="sm" :name="user.name" :src="user.avatar" />
            <span v-if="!collapsed" class="min-w-0 flex-1 truncate text-left">{{ user.name }}</span>
        </XButton>
    </template>
    <XDropdownMenuItem :icon="Settings" href="/settings/profile">Settings</XDropdownMenuItem>
    <XDropdownMenuItem :icon="LogOut" @select="router.post('/logout')">Log out</XDropdownMenuItem>
</XDropdownMenu>
```

Give every top-level item an icon, because it is all that shows when collapsed. `children` go one level deep. Use XSidebar once, in the layout. `useSidebar()` gives `open`, `mobileOpen` and `toggle`. For Laravel to render the saved width, share the cookie and pass it as `open`, as the starter kits do with `sidebarOpen`.
