# XBorderBeam

A short beam of light that travels round a border, for something that is running, such as a deploy or a sync.

```vue
<script setup lang="ts">
import { XBorderBeam } from '@/components/x/border-beam';
</script>

<template>
    <XBorderBeam class="border border-border bg-card p-6">
        <p class="font-medium">Deploying</p>
        <p class="text-sm text-muted-foreground">Building the app…</p>
    </XBorderBeam>
</template>
```

The beam runs along the box's own border, so give it a `border` class. Without one, it runs along the edge.

## Corners

The beam follows the corners in `radius`, which is the card radius by default. When you give the box other corners, give the beam the same:

```html
<XBorderBeam radius="var(--radius-lg)" class="rounded-lg border border-border bg-card p-4">Rounded like a field</XBorderBeam>
```

## Two beams

Put a second beam inside the first, and start it half way round with a negative `delay` of half the `duration`. `-m-px` lays it over the outer border, so both travel the same line:

```html
<XBorderBeam :duration="6" class="border border-border bg-card">
    <XBorderBeam :duration="6" :delay="-3" color="var(--chart-2)" class="-m-px p-6">Two beams</XBorderBeam>
</XBorderBeam>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `color` | The head of the beam | The brand colour |
| `tail` | The colour the beam fades to | Transparent |
| `size` | The length of the beam, in pixels | `80` |
| `duration` | Seconds for one lap | `6` |
| `delay` | Seconds before it starts. A negative number starts it part of the way round | `0` |
| `width` | The border it travels, in pixels | `1` |
| `reverse` | Goes the other way round | `false` |
| `radius` | The corners it follows | `var(--radius-card)` |
| `as` | The element | `div` |
| `class` | Classes for the box | |

## Accessibility

The beam is decoration, hidden from screen readers. Say in words what is happening, such as "Deploying", and use `role="status"` when it changes.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the beam is not shown.
