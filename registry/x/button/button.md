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

- One primary solid button per view or dialog.
- Set `type="submit"` in forms. The default is `button`.
- Do not swap the label for "Loading…". `loading` keeps the width steady.
- For a row with text on the left and an icon on the right, set `block` and give the text `min-w-0 flex-1 truncate text-left`.
- With `as-child`, pass exactly one element. The loader and the `leading` and `trailing` slots are not shown.
