# XHoverGrid

Grid squares that light up under the pointer and fade out behind it, so a section answers when someone moves over it:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid fade="center" />
        <h2 class="text-3xl font-semibold">Move your pointer here</h2>
        <p class="max-w-md text-muted-foreground">Each square lights up as you pass and fades behind you.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

It follows the pointer anywhere over that parent, even over the heading and buttons on top. `fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Trail

`trail` is how many milliseconds a square takes to fade after the pointer leaves:

```vue
<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid :trail="1500" fade="edges" />
        <h2 class="text-3xl font-semibold">A longer trail</h2>
        <p class="max-w-md text-muted-foreground">Squares take a second and a half to fade.</p>
    </section>
</template>
```

## Smaller squares

`size` is the width of a square, in pixels:

```vue
<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid :size="24" fade="center" />
        <h2 class="text-3xl font-semibold">A finer grid</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares follow the pointer more closely.</p>
    </section>
</template>
```

## Colour

A colour class and `squareOpacity` change the lit squares:

```vue
<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid class="text-primary" :square-opacity="0.35" fade="center" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">The lines and squares take the primary colour.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `hoverGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `size` | The width and height of each square, in pixels. | `40` |
| `trail` | Milliseconds a square takes to fade after the pointer leaves it. | `600` |
| `opacity` | How strong the lines are, from 0 to 1. | `0.14` |
| `squareOpacity` | How strong the square under the pointer is, from 0 to 1. | `0.22` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the lines stay and the squares do not light up.
