# XPageBack

A back button for the top of a detail page. It can show only an arrow, or its words too.

```vue
<script setup lang="ts">
import { XPageBack } from '@/components/x/page-back';
</script>

<template>
    <XPageBack href="/customers" label="Back to customers" />
</template>
```

`label` names the button for screen readers, so say where it goes.

## With its text

`text` shows words next to the arrow. `variant="link"` makes it a quiet link, for the space above a title. Start the label with the same words, so voice control finds the button by what it shows.

```html
<div class="flex flex-col items-start gap-6">
    <XPageBack href="/customers" text="Customers" label="Customers, back to the list" />
    <XPageBack href="/customers" text="All customers" label="All customers, back to the list" variant="link" />
</div>
```

## With a breadcrumb

On wide screens a breadcrumb shows the whole path. On phones there is room for the back button only, so show one or the other:

```html
<div class="flex items-center gap-3">
    <XPageBack href="/customers" label="Back to customers" class="sm:hidden" />
    <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" class="max-sm:hidden" />
</div>
```

## Without a link

Without `href` it is a button. Go back in the browser's history, or to the list when someone opened the page from a shared link and there is nowhere to go back to:

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { XPageBack } from '@/components/x/page-back';

function back(): void {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        router.visit('/customers');
    }
}
</script>

<template>
    <XPageBack label="Back" @click="back" />
</template>
```

## Keep the list's place

Link back with the list's page and filters, so people land where they left and not on page one. With Laravel, pass the address the list was opened from:

```php
return Inertia::render('Customers/Show', [
    'customer' => $customer,
    'back' => url()->previous(route('customers.index')),
]);
```

```html
<XPageBack :href="back" label="Back to customers" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `label` | Required. Where it goes, read by screen readers | |
| `href` | The page to go back to. Without it, handle `@click` | |
| `text` | Words shown next to the arrow | |
| `variant` | `button`, or `link` for a quiet link | `button` |

## Accessibility

With `href` it is a real link, so it opens in a new tab with a middle click, and screen readers call it a link. Without `href` it is a button. Either way, `label` is its name.
