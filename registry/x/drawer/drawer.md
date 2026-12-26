# XDrawer

A panel that slides in from the side, for filters, details or a form that keeps the page in view.

```vue
<script setup lang="ts">
import { useId, watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';

const open = defineModel<boolean>('open', { default: false });
const props = defineProps<{ /** Without one, the form adds a customer. */ customer: Customer | null }>();

const formId = useId();
const fields = () => ({ name: props.customer?.name ?? '' });
const form = useXForm(z.object({ name: z.string().trim().min(1, 'Enter a name.') }), fields());

watch(open, (isOpen) => {
    if (isOpen) {
        form.defaults(fields()).reset();
        form.clearErrors();
    }
});

function save() {
    form.submit(props.customer ? 'put' : 'post', props.customer ? `/customers/${props.customer.id}` : '/customers', { preserveScroll: true, onSuccess: () => (open.value = false) });
}
</script>

<template>
    <XDrawer v-model:open="open" :title="customer ? 'Edit customer' : 'Add customer'" :persistent="form.processing">
        <form :id="formId" class="flex flex-col gap-5" novalidate @submit.prevent="save">
            <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
        </form>
        <template #footer>
            <XButton severity="secondary" :disabled="form.processing" @click="open = false">Cancel</XButton>
            <XButton type="submit" :form="formId" :loading="form.processing">Save</XButton>
        </template>
    </XDrawer>
</template>
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `title`, `description` | `title` is required | |
| `side` | `right` or `left` | `right` |
| `size` | `sm`, `md` or `lg` | `md` |
| `floating` | A gap around the drawer, with round corners | `true` |
| `bare` | Only your content, up to the edges, with no title or close button. Screen readers still read the title | `false` |
| `persistent` | Only your buttons can close it | `false` |
| `v-model:open` | Open or close it yourself | |

Slots: default, `footer`, `icon` for a picture before the title, and `trigger` for one button that opens it.

The footer is outside the form, so the submit button needs `type="submit"` and the form's id in `form`. Its buttons sit side by side and share the width, and one button fills it. Put the main one last.

## Edge to edge

Drawers float, with a gap around them. Use `:floating="false"` for one that fills the edge of the screen.

```html
<XDrawer :floating="false" title="Filters" description="Choose which invoices to show.">
    <template #trigger><XButton severity="secondary">Open edge to edge</XButton></template>
    <XCheckbox v-model="late" label="Only late invoices" />
    <template #footer>
        <XButton severity="secondary" @click="late = false">Clear</XButton>
    </template>
</XDrawer>
```

For every drawer, change it in `components/x/config.ts`:

```ts
components: {
    drawer: { floating: false },
},
```

## Nested drawers

Put a drawer inside another, or open one from another. The ones behind shrink and show their edge. Escape, or a click outside, closes only the front one, so people go back one level at a time.

```html
<XDrawer title="Order 1042">
    <template #trigger><XButton severity="secondary">Open order</XButton></template>
    <p>3 items for Acme Ltd.</p>
    <XDrawer title="Acme Ltd">
        <template #trigger><XButton class="mt-5" severity="secondary">Open customer</XButton></template>
        <p>Customer since 2024.</p>
        <XDrawer title="Invoice 88">
            <template #trigger><XButton class="mt-5" severity="secondary">Open invoice</XButton></template>
            <p>Due on 30 June.</p>
            <XDrawer title="Payment">
                <template #trigger><XButton class="mt-5" severity="secondary">Open payment</XButton></template>
                <p>Paid by bank transfer.</p>
            </XDrawer>
        </XDrawer>
    </XDrawer>
</XDrawer>
```

Two levels are easy to follow. If you need more, consider giving that content its own page.

## Blur

The page behind every dialog, drawer, bottom sheet and other panel is blurred. To only darken it, set `backdrop: { blur: false }` in `components/x/config.ts`.

## Motion

It slides in from its side. With `motion: 'none'` it fades in place instead. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).

## Drawer, dialog or bottom sheet?

A drawer suits longer content that people want next to the page. For a short question use XDialog. On phones, XBottomSheet is easier to reach with a thumb.
