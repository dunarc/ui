# XLoader

A small loading animation. For a whole page or card, prefer a skeleton.

```vue
<script setup lang="ts">
import { XLoader } from '@/components/x/loaders';
</script>

<template>
    <XLoader label="Loading reviews" />
    <XLoader variant="ring" size="lg" label="Uploading" />
</template>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `dots`, `ring`, `spokes`, `bars`, `pulse`, `bounce` | `components.loader.variant` in `config.ts` |
| `size` | `sm` 16px, `md` 20px, `lg` 32px | `md` |
| `label` | Read by screen readers | none |

## Color

The loader uses the text color around it, so a text class is all you need:

```html
<XLoader class="text-muted-foreground" label="Loading reviews" />
```

## With text

Set a `label` when the loader is on its own. If there's already text next to it, leave the label out so screen readers don't say it twice:

```html
<p class="flex items-center gap-2"><XLoader size="sm" /> Loading reviews</p>
```

## In a button

XButton has a loader built in:

```html
<XButton loading>Save</XButton>
```
