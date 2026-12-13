# XMagnetic

Pulls an element gently toward a pointer that comes near, for a call to action that invites a click.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XMagnetic } from '@/components/x/magnetic';
</script>

<template>
    <XMagnetic>
        <XButton shape="pill">Get started</XButton>
    </XMagnetic>
</template>
```

When the pointer comes within `range` pixels of its edge, the element follows it part of the way. When the pointer moves off, it springs back. The click itself is never moved away from the pointer.

## Strength and range

`strength` is how far it follows, from 0 to 1, and `range` how near the pointer must come, in pixels from its edge:

```html
<XMagnetic :strength="0.15" :range="40"><XButton>Calm</XButton></XMagnetic>
<XMagnetic :strength="0.5" :range="100"><XButton>Eager</XButton></XMagnetic>
```

## Side by side

Each one pulls on its own. Two buttons next to each other both lean toward a pointer between them, and the one the pointer comes from leans first.

```html
<div class="flex gap-4">
    <XMagnetic><XButton icon severity="secondary" aria-label="Like"><Heart class="size-4" /></XButton></XMagnetic>
    <XMagnetic><XButton shape="pill">Get started</XButton></XMagnetic>
</div>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `strength` | How far it follows the pointer, from 0 to 1 | `0.3` |
| `range` | How near the pointer must come, in pixels from its edge | `60` |
| `class` | Classes for the wrapper | |

## Accessibility

Only the pointer moves it. Keyboard focus and screen readers find the element where it always is, and touch screens leave it still.

## Motion

It uses the spring of the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the element stays in place.
