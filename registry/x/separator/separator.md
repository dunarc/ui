# XSeparator

A horizontal or vertical line that divides content, with optional text.

```vue
<script setup lang="ts">
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <XSeparator />
</template>
```

## With text

Add a `label`, and use `align` to place it at the start, center or end.

```html
<div class="flex w-full max-w-sm flex-col gap-6">
    <XSeparator label="Today" align="start" />
    <XSeparator label="or" />
    <XSeparator label="End of list" align="end" />
</div>
```

## Vertical

A vertical separator stretches to the height of the flex row around it.

```html
<div class="flex gap-3 text-sm">
    Draft
    <XSeparator orientation="vertical" />
    6 Dec, 2026
    <XSeparator orientation="vertical" />
    $240.00
</div>
```

## Vertical with text

Labels work here too. `align="start"` moves the text to the top, and `end` to the bottom.

```html
<div class="flex h-40 w-full max-w-sm items-center gap-6">
    <XButton class="flex-1" severity="secondary">Sign in</XButton>
    <XSeparator orientation="vertical" label="or" />
    <XButton class="flex-1">Sign up</XButton>
</div>
```

## Line styles

Choose between `solid`, `dashed` and `dotted`.

```html
<div class="flex w-full max-w-sm flex-col gap-6">
    <XSeparator variant="solid" label="Solid" />
    <XSeparator variant="dashed" label="Dashed" />
    <XSeparator variant="dotted" label="Dotted" />
</div>
```

## Custom content

Use the default slot for an icon, a badge or a button.

```html
<div class="flex w-full max-w-sm flex-col gap-6">
    <XSeparator variant="dashed" align="end">
        <Scissors class="size-4 -scale-x-100" :stroke-width="1.5" />
    </XSeparator>
    <XSeparator>
        <XButton size="sm" severity="secondary">Show 12 more</XButton>
    </XSeparator>
</div>
```

## Color

The line follows your theme. To change it in one place, add a border color class:

```html
<XSeparator class="border-primary-ink" label="New messages" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `orientation` | `horizontal` or `vertical` | `horizontal` |
| `variant` | `solid`, `dashed` or `dotted` | `solid` |
| `label` | Text in the line, such as "or" between two ways to sign in | |
| `align` | Where the text sits: `start`, `center` or `end` | `center` |

## Slots

| Slot | Purpose |
| --- | --- |
| `default` | An icon, badge or button in the line, in place of `label` |

## Accessibility

The line itself is hidden from screen readers, but the text in it is read. To divide a page into sections, use real headings as well.
