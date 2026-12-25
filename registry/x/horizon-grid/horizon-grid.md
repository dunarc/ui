# XHorizonGrid

A grid floor that runs off to the horizon and rolls slowly towards you, for a hero with a sense of distance:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid />
        <h2 class="text-3xl font-semibold">The road ahead</h2>
        <p class="max-w-md text-muted-foreground">See next quarter's sales before they happen.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

The floor always fades into the horizon. `fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Angle

`angle` tilts the floor back. A higher angle lies flatter and puts the horizon lower:

```vue
<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid :angle="75" />
        <h2 class="text-3xl font-semibold">Flatter ground</h2>
        <p class="max-w-md text-muted-foreground">At 75 degrees the floor stays near the bottom.</p>
    </section>
</template>
```

## Size and speed

`size` is a square before the tilt, in pixels, and `speed` the seconds to roll one square towards you:

```vue
<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid :size="40" :speed="0.5" />
        <h2 class="text-3xl font-semibold">Moving faster</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares that roll twice as fast.</p>
    </section>
</template>
```

## Colour

A colour class and a lower `opacity` make the floor part of the brand:

```vue
<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid class="text-primary" :opacity="0.35" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">The lines take the primary colour.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `horizonGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `angle` | How far the grid is tilted back, in degrees. Higher lies flatter. | `65` |
| `size` | The width and height of each square, in pixels, before the tilt. | `60` |
| `opacity` | How strong the lines are, from 0 to 1. | `0.5` |
| `speed` | Seconds for the grid to roll one square towards you. | `1` |
| `fade` | Where it stays visible, besides the fade into the horizon it always has. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the floor stands still.
