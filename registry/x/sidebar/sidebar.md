# XSidebar

The whole dashboard frame: a sidebar that collapses to icons, a top bar, and a menu that slides in on phones. The links inside are a `nav-menu`, so they work the same way. The example also uses `app-logo` and `breadcrumb`.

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
| `groups` | `{ label?, items }`. Items: `{ label, href?, icon?, badge?, badgeTone?, external?, children? }` |
| `current` | The page address. Its link is highlighted, and the menu closes when it changes |
| `v-model:open` | Wide or icons only. Saved in the `sidebar_state` cookie |
| `label` | Names the navigation for screen readers |
| `indicator` | How children show they belong to their parent: `line`, `dots`, `curve`, `arrow` or `hook`. See the nav menu |
| `branches` | For curves and arrows: `all`, or `current` for only the path to the current page |
| `tabs` | A bar of up to five tabs along the bottom of phones. See below |
| `variant` | `default`, or `floating` for a rounded sidebar on a tinted page. See below |

XSidebar already pads the page, so pages inside it need no padding of their own. The `logo` slot shows on large screens, and the `footer` slot everywhere. In a Laravel starter kit this replaces the content of `layouts/app/AppSidebarLayout.vue`. `AccountMenu` is your own file, because every app signs out differently:

```vue
<!-- add avatar button dropdown-menu -->
<XDropdownMenu side="top" align="start">
    <template #trigger>
        <XButton severity="neutral" scheme="ghost" :icon="collapsed" :block="!collapsed" :class="!collapsed && 'px-2'" :aria-label="`${user.name}, account menu`">
            <XAvatar decorative size="sm" :name="user.name" :src="user.avatar" />
            <span v-if="!collapsed" class="min-w-0 flex-1 truncate text-left">{{ user.name }}</span>
        </XButton>
    </template>
    <XDropdownMenuItem :icon="Settings" href="/settings/profile">Settings</XDropdownMenuItem>
    <XDropdownMenuItem :icon="LogOut" @select="router.post('/logout')">Log out</XDropdownMenuItem>
</XDropdownMenu>
```

Give every top-level item an icon, because it is all that shows when collapsed. `children` can have children of their own, and parents above the current page open by themselves. Use XSidebar once, in the layout. `useSidebar()` gives `open`, `mobileOpen` and `toggle`. For Laravel to render the saved width, share the cookie and pass it as `open`, as the starter kits do with `sidebarOpen`.

## Floating

`variant="floating"` draws the sidebar as a rounded panel with a gap around it, on a lightly tinted page. The button that collapses it moves beside the logo, and there is no bar above the page: the `header` slot becomes a plain row that scrolls with the page, which suits a page title with search and buttons beside it. On phones the tabs become a rounded bar of icons, and their labels are still read out.

```vue
<template>
    <XSidebar variant="floating" :groups="groups" :current="page.url" :tabs="tabs">
        <template #header>
            <h1 class="text-2xl font-semibold">Good afternoon, Amara</h1>
            <XSearchTrigger class="ms-auto" @click="searching = true" />
        </template>
        <slot />
    </XSidebar>
</template>
```

To use it for every sidebar in the app, set `sidebar: { variant: 'floating' }` under `components` in `config.ts`.

## A team switcher

The `switcher` slot sits under the logo, above the links, and at the top of the menu on phones. It suits a team or workspace switcher: a button that opens a dropdown menu of teams. The slot gets `collapsed`, so the button can shrink to the team's logo.

```vue
<template>
    <XSidebar :groups="groups" :current="page.url">
        <template #switcher="{ collapsed }">
            <XDropdownMenu align="start">
                <template #trigger>
                    <XButton severity="neutral" scheme="outline" :icon="collapsed" :block="!collapsed" :aria-label="`${team.name}, switch team`">
                        <XAvatar decorative size="sm" shape="square" :name="team.name" :src="team.logo" />
                        <span v-if="!collapsed" class="min-w-0 flex-1 truncate text-left">{{ team.name }}</span>
                    </XButton>
                </template>
                <XDropdownMenuRadio v-model="teamId" label="Your teams" :options="teams" />
            </XDropdownMenu>
        </template>
        <slot />
    </XSidebar>
</template>
```

Give each option in `teams` an `avatar` and a `description`, such as "Owner · 8 members", and the menu shows them beside each team.

## Tabs on phones

On phones the menu hides behind a button. `tabs` adds a bar along the bottom with the pages people use most, so they are one tap away. A tab can link to a page, show the person's picture, open the side menu with `menu`, or be the large button in the middle with `primary`. A tab without `href` fires `tab`, so the large button can open a dialog. `XSaveBar` and `XSelectionBar` float above the tabs.

```vue
<script setup lang="ts">
import { Folder, Home, Plus } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XSidebar, type XSidebarTab } from '@/components/x/sidebar';

const page = usePage();
const creating = ref(false);

const tabs: XSidebarTab[] = [
    { label: 'Overview', href: '/overview', icon: Home },
    { label: 'Projects', href: '/projects', icon: Folder },
    { label: 'New project', icon: Plus, primary: true },
    { label: 'You', avatar: { name: 'Amara Okafor' }, menu: true },
];
</script>

<template>
    <XSidebar :groups="groups" :current="page.url" :tabs="tabs" @tab="creating = $event.primary">
        <slot />
    </XSidebar>
</template>
```

The bar only shows below the large breakpoint, and the page gets room under it.

## A banner over every page

The `banner` slot sits above the header, across the page, such as for a payment that failed. It scrolls away with the page, and the header stays at the top. Leave it empty and it takes no space.

```vue
<template>
    <XSidebar :groups="groups" :current="page.url">
        <template v-if="failed" #banner>
            <div role="alert" class="flex items-center gap-3 border-b border-destructive-ink/20 bg-destructive-ink/10 px-4 py-2.5 text-sm md:px-6">
                The payment for Pro did not go through.
                <XButton as-child size="sm" severity="danger" class="ms-auto"><XLink href="/settings/billing">Update card</XLink></XButton>
            </div>
        </template>
        <slot />
    </XSidebar>
</template>
```

## A bar across everything

The `top` slot spans the whole page, the sidebar too, and stays in view as the page scrolls. The sidebar and the header sit below it. Use it for something that must not be missed, such as an admin who is signed in as someone else.

```vue
<template>
    <XSidebar :groups :current="page.url">
        <template v-if="impersonating" #top>
            <ImpersonationBar :impersonating />
        </template>
        <slot />
    </XSidebar>
</template>
```

## Motion

The highlight glides to the current page when it changes, and groups open and close smoothly. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one menu still, put it inside an element with `data-motion="none"`.
