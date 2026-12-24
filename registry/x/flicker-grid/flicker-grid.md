# XFlickerGrid

Small squares that flicker on and off like a wall of tiny lights, drawn on a canvas so a whole page of them stays smooth:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid fade="center" />
        <h2 class="text-3xl font-semibold">Always on</h2>
        <p class="max-w-md text-muted-foreground">Your shop takes orders day and night, even while you sleep.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

`fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Size and spacing

`size` is the width of a square and `gap` the space between them, both in pixels:

```vue
<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid :size="3" :gap="4" fade="edges" />
        <h2 class="text-3xl font-semibold">A finer screen</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares packed closer together.</p>
    </section>
</template>
```

## How often

`chance` is the share of squares that change each second. Lower is calmer:

```vue
<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid :chance="0.1" fade="center" />
        <h2 class="text-3xl font-semibold">A slow flicker</h2>
        <p class="max-w-md text-muted-foreground">One square in ten changes each second.</p>
    </section>
</template>
```

## Colour

A colour class and `opacity`, the brightest a square gets, change the lights:

```vue
<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid class="text-primary" :opacity="0.5" fade="bottom" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">Brighter squares in the primary colour.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `flickerGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `size` | The width and height of each square, in pixels. | `4` |
| `gap` | Space between the squares, in pixels. | `6` |
| `chance` | The share of squares that change each second, from 0 to 1. | `0.3` |
| `opacity` | The brightest a square gets, from 0 to 1. | `0.3` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the squares stay as they are and do not flicker. It stops drawing while it is scrolled out of view or the tab is hidden.
