# XPagination

Moves through the pages of a list, with an optional choice of rows per page. XTable already includes it.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XPagination } from '@/components/x/pagination';

const page = ref(3);
</script>

<template>
    <XPagination v-model:page="page" :total="196" />
</template>
```

`total` is the number of items in the whole list, and `per-page` is how many fit on a page, 10 unless you say otherwise. The summary on the left updates as the page changes.

## Arrows only

`simple` hides the page numbers and shows "3 / 20" between the arrows. It suits a card or a narrow column.

```html
<XPagination v-model:page="page" :total="196" simple />
```

## Without the summary

`hide-summary` leaves out "Showing 21–30 of 196", for when the total already shows above the list.

```html
<XPagination v-model:page="page" :total="196" hide-summary />
```

## While loading

`disabled` locks every button while the next page loads, so nobody clicks twice and skips a page. Press a page in the example to see it.

```html
<XPagination v-model:page="page" :total="196" :disabled="loading" />
```

## On phones

Phones always show the arrows and "3 / 20", because a row of page numbers doesn't fit. The summary stays, and moves above the buttons when there is no room beside them. You don't need to set anything for this.

## With Laravel

Paginate in the controller. `withQueryString()` keeps filters and search in the links:

```php
public function index(): Response
{
    return Inertia::render('Invoices/Index', [
        'invoices' => Invoice::latest()->paginate(10)->withQueryString(),
    ]);
}
```

Then ask for the new page when it changes:

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { XPagination } from '@/components/x/pagination';

defineProps<{ invoices: { current_page: number; per_page: number; total: number } }>();

function show(page: number): void {
    router.get('/invoices', { page }, { preserveState: true, preserveScroll: true });
}
</script>

<template>
    <XPagination :page="invoices.current_page" :total="invoices.total" :per-page="invoices.per_page" @update:page="show" />
</template>
```

The page goes in the address as `?page=3`, so a refresh or a shared link opens the same page. `preserveState` keeps the rest of the page as it is, such as an open filter, and `preserveScroll` stops the window jumping to the top.

## Rows per page

`per-page-options` adds a "Rows per page" menu. When the size changes, the page moves so the first row on screen stays: row 21 is on page 3 at 10 a page, and on page 1 at 25 a page.

```html
<XPagination v-model:page="page" v-model:per-page="perPage" :total="196" :per-page-options="[10, 25, 50]" />
```

The menu hides itself when the whole list fits in the smallest size. With Laravel, `@change` gives the page and the size together, so one request does both:

```ts
function show({ page, perPage }: { page: number; perPage: number }): void {
    router.get('/invoices', { page, per_page: perPage }, { preserveState: true, preserveScroll: true });
}
```

On the server, only accept the sizes you offer:

```php
$perPage = in_array($request->integer('per_page'), [10, 25, 50]) ? $request->integer('per_page') : 10;

return Inertia::render('Invoices/Index', [
    'invoices' => Invoice::latest()->paginate($perPage)->withQueryString(),
]);
```

## Next and previous only

Laravel's `cursorPaginate()` is faster on long lists, but it has no total and no page numbers, only a cursor for each side. Pass them as `previous` and `next`, and `@cursor` gives you the one that was pressed.

```html
<XPagination :previous="invoices.prev_cursor" :next="invoices.next_cursor" @cursor="(cursor) => router.get('/invoices', { cursor }, { preserveState: true })" />
```

```php
'invoices' => Invoice::latest('id')->cursorPaginate(25),
```

A button is disabled when there is nothing on that side, and both are hidden when everything fits on one page. `per-page-options` works here too.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model:page` | The current page, starting at 1 | `1` |
| `total` | Number of items in the whole list | `0` |
| `v-model:per-page` | How many items fit on a page | `10` |
| `per-page-options` | Sizes to choose from, such as `[10, 25, 50]`. Adds the "Rows per page" menu | |
| `simple` | Arrows and "3 / 20" only. Phones always look like this | `false` |
| `hide-summary` | Leaves out "Showing 21–30 of 196" | `false` |
| `disabled` | Locks the buttons while a page loads | `false` |
| `previous`, `next` | Cursors for next and previous only. Passing either one turns it on | |
| `label` | Names the navigation for screen readers | `Pagination` |

## Events

| Event | Gets |
| --- | --- |
| `update:page` | The new page |
| `update:per-page` | The new page size |
| `change` | `{ page, perPage }` after either one changes, for a single request |
| `cursor` | The cursor of the side that was pressed |

## Accessibility

The buttons sit in a `nav` named by `label`. When a page has two lists, give each its own label, such as "Pages of invoices". The current page is marked with `aria-current="page"`, and the arrows are named "Previous page" and "Next page". The summary is announced when the page changes, so screen reader users hear "Showing 21–30 of 196" without moving to it.
