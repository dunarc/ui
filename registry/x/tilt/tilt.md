# XTilt

A card that leans in 3D toward the pointer, for something people can pick up, such as a pricing card or a gift card.

```vue
<script setup lang="ts">
import { XTilt } from '@/components/x/tilt';
</script>

<template>
    <XTilt class="rounded-card border border-border bg-card p-6">
        <p class="font-semibold">Gift card</p>
        <p class="text-sm text-muted-foreground">₦50,000</p>
    </XTilt>
</template>
```

It leans while the pointer moves over it, and settles back with a spring when the pointer leaves.

## How far it leans

`max` is the most it leans, in degrees, and `scale` how much it grows while it leans. Keep both small on cards with text, so the text stays easy to read. `reverse` leans away from the pointer instead.

```html
<XTilt :max="15" :scale="1.05" class="rounded-card bg-primary p-6 text-primary-foreground">A livelier tilt</XTilt>
<XTilt :max="4" :scale="1" class="rounded-card border border-border bg-card p-6">Barely there</XTilt>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `max` | The most it leans, in degrees | `8` |
| `scale` | How much it grows while it leans. `1` keeps its size | `1.02` |
| `reverse` | Leans away from the pointer | `false` |
| `class` | Classes for the card | |

## Accessibility

The tilt is decoration. Phones have no hover, so it only plays with a mouse or trackpad, and nothing should depend on it.

## Motion

It uses the spring of the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the card stays flat.
