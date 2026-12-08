# XButton

Every clickable action. Use a link for navigation, styled with `as-child`.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <XButton type="submit" :loading="saving">Save changes</XButton>
    <XButton severity="neutral" scheme="ghost">Cancel</XButton>
    <XButton severity="danger" scheme="outline">Delete</XButton>
    <XButton as-child><Link href="/reviews">View reviews</Link></XButton>
    <XButton icon scheme="ghost" severity="neutral" aria-label="Search"><Search class="size-5" :stroke-width="1.5" /></XButton>
</template>
```

| Prop | Values | Default |
| --- | --- | --- |
| `severity` | `primary` main action, `secondary` supporting, `danger` destructive, `neutral` cancel or quiet | `primary` |
| `scheme` | `solid`, `outline`, `ghost`, `link` | `solid` |
| `size` | `xs`, `sm`, `md`, `lg`. All follow the theme's control height | `md` |
| `shape` | `default`, `pill` | `default` |
| `icon` | Square, for one icon. Needs `aria-label` | `false` |
| `block` | Full width | `false` |
| `loading` | Shows the loader and blocks clicks | `false` |
| `loader` | `dots`, `ring`, `spokes`, `bars`, `pulse`, `bounce` | project setting |
| `type` | `button`, `submit`, `reset` | `button` |

Slots: default, `leading`, `trailing`.

## Choosing a style

Stick to one solid `primary` button per page or dialog, so the main action stands out. Everything else can be `secondary`, or `neutral` for something quiet like Cancel.

```html
<XButton severity="neutral" scheme="ghost">Cancel</XButton>
<XButton>Save changes</XButton>
```

## In a form

Buttons have `type="button"` by default, so they never submit a form by accident. Set `type="submit"` on the one that should:

```html
<XButton type="submit" :loading="form.processing">Save changes</XButton>
```

There's no need to change the text to "Loading…". The loader takes its place, and the button keeps its width.

## As a link

With `as-child`, the element inside takes on the look of the button. Pass exactly one element. The loader and the `leading` and `trailing` slots aren't available here.

```html
<XButton as-child>
    <Link href="/reviews">View reviews</Link>
</XButton>
```

## Text and icon at opposite ends

Make the button full width and let the text take up the free space:

```html
<XButton block severity="secondary">
    <span class="min-w-0 flex-1 truncate text-left">Choose a customer</span>
    <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
</XButton>
```
