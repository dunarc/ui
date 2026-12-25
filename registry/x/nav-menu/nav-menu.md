# XNavMenu

A menu of links whose children open below their parent, as deep as you need. A line, dots, curves or arrows tie each child to its parent and point to the current page.

```vue
<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { BookOpen, Layers, Settings } from '@dunarc/icons';
import { XNavMenu, type XNavGroup } from '@/components/x/nav-menu';

const page = usePage();

const groups: XNavGroup[] = [
    {
        items: [
            { label: 'Introduction', href: '/docs', icon: BookOpen },
            {
                label: 'Components',
                icon: Layers,
                children: [
                    { label: 'Button', href: '/docs/button' },
                    { label: 'Dialog', href: '/docs/dialog' },
                    { label: 'Select', href: '/docs/select' },
                    { label: 'Tooltip', href: '/docs/tooltip' },
                ],
            },
            { label: 'Settings', href: '/docs/settings', icon: Settings },
        ],
    },
];
</script>

<template>
    <XNavMenu :groups="groups" :current="page.url" label="Docs" />
</template>
```

The link for `current` is highlighted, and every parent above it opens by itself. The closest match wins, so `/docs/select/options` still marks Select. Without groups, pass the links as `items`.

## Indicators

`indicator` picks how children show they belong to their parent. The dark part always marks the way to the current page.

```html
<div class="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <XNavMenu :items="items" current="/docs/select" indicator="line" label="Line menu" />
    <XNavMenu :items="items" current="/docs/select" indicator="dots" label="Dots menu" />
    <XNavMenu :items="items" current="/docs/select" indicator="curve" label="Curve menu" />
    <XNavMenu :items="items" current="/docs/select" indicator="arrow" label="Arrow menu" />
    <XNavMenu :items="items" current="/docs/select" indicator="hook" label="Hook menu" />
</div>
```

`line` is the default. `dots` puts a dot on each child. `curve` and `arrow` draw a branch to every child, with a dark path from the top of the list down to the current one. `hook` is a single stroke to the current page that ends in a one-sided arrowhead.

## Current page only

For curves and arrows, `branches="current"` draws only the path to the current page, and nothing next to the other children.

```html
<div class="grid w-full gap-6 sm:grid-cols-2">
    <XNavMenu :items="items" current="/docs/select" indicator="curve" branches="current" label="Curve menu, current page only" />
    <XNavMenu :items="items" current="/docs/select" indicator="arrow" branches="current" label="Arrow menu, current page only" />
</div>
```

## Deeper levels

Children can have children of their own. Every level draws its own indicator, and each parent on the way to the current page is darker.

```html
<XNavMenu
    :items="[
        {
            label: 'Store',
            icon: ShoppingBag,
            children: [
                { label: 'Orders', href: '/store/orders' },
                {
                    label: 'Products',
                    children: [
                        { label: 'All products', href: '/store/products' },
                        { label: 'Categories', href: '/store/products/categories' },
                        { label: 'Stock', href: '/store/products/stock' },
                    ],
                },
                { label: 'Customers', href: '/store/customers' },
            ],
        },
    ]"
    current="/store/products/categories"
    indicator="arrow"
    label="Store"
    class="w-64"
/>
```

## Badges and actions

`badge` adds a count or a word after the label, and `badgeTone` colours it. The `action` slot puts a button at the end of a link. It gets the `item`, so render nothing for links that need none.

```html
<XNavMenu :items="inbox" current="/mail/inbox" label="Mail" class="w-64">
    <template #action="{ item }">
        <XButton v-if="item.label === 'Drafts'" severity="neutral" scheme="ghost" size="sm" icon aria-label="New draft">
            <Plus class="size-4" :stroke-width="1.5" />
        </XButton>
    </template>
</XNavMenu>
```

## Colours

`color` puts a small square in that colour where the icon goes. Use it for links to things that have a colour of their own, such as pinned projects or labels. `dot` puts a small round dot there instead, for a state such as how urgent a list is.

```vue
<script setup lang="ts">
import { XNavMenu, type XNavGroup } from '@/components/x/nav-menu';

const groups: XNavGroup[] = [
    {
        label: 'Pinned',
        items: [
            { label: 'Brand refresh', href: '/projects/HAL-142', color: '#1F6FCF' },
            { label: 'Mobile app v2', href: '/projects/HAL-139', color: '#00876C' },
            { label: 'Lagos launch', href: '/projects/HAL-137', color: '#C9541A' },
        ],
    },
    {
        label: 'Needs a look',
        items: [
            { label: 'Failed payments', href: '/admin/payments?status=failed', dot: 'var(--color-destructive)', badge: 3 },
            { label: 'Unconfirmed emails', href: '/admin/users?show=unconfirmed', dot: 'var(--color-border-strong)', badge: 41 },
        ],
    },
];
</script>

<template>
    <XNavMenu :groups="groups" current="/projects/HAL-139" label="Pinned projects and lists" class="w-64" />
</template>
```

## Collapsed

`collapsed` shows only icons. Each icon has a tooltip, and a parent opens its children in a menu to the side. Give every top-level item an icon.

```html
<XNavMenu :groups="groups" current="/docs/select" collapsed label="Docs" class="w-14" />
```

## Change the default

Set the indicator for every menu, the sidebar's too, in `config.ts`:

```ts
components: {
    navMenu: { indicator: 'hook', branches: 'all' },
},
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `groups` | `{ label?, items }[]`, links in labelled groups | |
| `items` | Links without groups. Use this or `groups` | |
| `current` | The page address. With Inertia: `usePage().url` | |
| `indicator` | `line`, `dots`, `curve`, `arrow` or `hook` | `line` |
| `branches` | For curves and arrows: `all`, or `current` for only the path to the current page | `all` |
| `collapsed` | Icons only, with children in a menu to the side | `false` |
| `label` | Names the menu for screen readers | `Main` |

Each item is `{ label, href?, icon?, badge?, badgeTone?, external?, children? }`. An item with `children` opens and closes; it doesn't link anywhere itself.

## Slots and events

| Name | Purpose |
| --- | --- |
| `action` slot | A button at the end of a row. Gets `{ item }` |
| `navigate` event | A link was clicked. Gets the item, so a phone menu can close |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves through the links and parents that show |
| `↓`, `↑` | The next or previous row |
| `Home`, `End` | The first or last row |
| `→` | Opens a closed parent |
| `←` | Closes an open parent, or moves to the parent of a child |
| `Enter`, `Space` | Follows a link, or opens and closes a parent |

## Motion

The highlight glides to the current page when it changes, a second one follows the pointer from row to row, and parents open and close smoothly. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.

## Accessibility

The menu is a `nav` named by `label`. The current link has `aria-current="page"`, and parents tell screen readers whether they are open. The lines, dots and arrows are hidden from screen readers, because the current page is already announced.
