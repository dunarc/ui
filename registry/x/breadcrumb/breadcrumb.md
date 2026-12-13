# XBreadcrumb

Where this page sits, with links back up. Deep paths fold their middle levels into a menu, and phones show the last two.

```vue
<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
</template>
```

The last item is the current page, so it needs no `href`.

## Without a link

An item with no `href` shows as plain text. Use it for a level that has no page of its own, such as a settings group.

```html
<XBreadcrumb :items="[{ title: 'Settings' }, { title: 'Team', href: '/settings/team' }, { title: 'Invite people' }]" />
```

## Long titles

Titles shorten with "…" instead of wrapping onto a second line. Links stop at 10rem, and the current page takes the room that is left.

```html
<div class="w-72 rounded-lg border border-dashed border-border p-3">
    <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Northbridge Engineering and Construction Ltd' }]" />
</div>
```

## Icons

Give an item an `icon`. With `iconOnly`, the first item shows only its icon, which saves room, and screen readers still read its title.

```vue
<script setup lang="ts">
import { Home } from '@dunarc/icons';
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb :items="[{ title: 'Home', href: '/', icon: Home, iconOnly: true }, { title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
</template>
```

## Deep paths

Past four items, the middle ones fold into a menu after the first. Set the limit with `max`.

```html
<XBreadcrumb
    :items="[
        { title: 'Home', href: '/' },
        { title: 'Customers', href: '/customers' },
        { title: 'Acme Ltd', href: '/customers/42' },
        { title: 'Invoices', href: '/customers/42/invoices' },
        { title: 'INV-1034' },
    ]"
/>
```

## On phones

Phones show the parent and the current page. Everything above them goes into the same kind of menu, so no level is lost.

## In a page header

Most pages put the breadcrumb above the title, with the page's actions beside it.

```html
<div class="flex w-full max-w-xl flex-col gap-3">
    <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
    <div class="flex flex-wrap items-center justify-between gap-3">
        <XHeading size="h2" as="p">Acme Ltd</XHeading>
        <div class="flex gap-2">
            <XButton severity="secondary">Edit</XButton>
            <XButton>New invoice</XButton>
        </div>
    </div>
</div>
```

## With Laravel

Build the items in the controller, and pass them to the page:

```php
return Inertia::render('Customers/Show', [
    'customer' => $customer,
    'breadcrumbs' => [
        ['title' => 'Customers', 'href' => route('customers.index')],
        ['title' => $customer->name],
    ],
]);
```

```html
<XBreadcrumb :items="breadcrumbs" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | `{ title, href?, icon?, iconOnly? }[]`. The last one is the current page | |
| `max` | The most items shown before the middle ones fold into a menu | `4` |

## Accessibility

The breadcrumb is a `nav` named "Breadcrumb", and the current page is marked with `aria-current="page"`. The arrows between items are hidden from screen readers. The menu button says how many pages it holds, such as "2 more pages".
