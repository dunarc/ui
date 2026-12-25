# XLineGrid

Square grid lines behind a section, like graph paper, with squares you can fill to draw the eye:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid fade="center" :squares="[[4, 2], [6, 1], [9, 3], [12, 2]]" />
        <h2 class="text-3xl font-semibold">Plan the week in minutes</h2>
        <p class="max-w-md text-muted-foreground">Rotas, shifts and time off for the whole team on one board.</p>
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

## Filled squares

`squares` lists the squares to fill, as `[column, row]` counted from 0 at the top left. They are half as strong as the lines:

```vue
<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid :size="32" :squares="[[2, 1], [3, 4], [8, 2], [10, 5], [14, 1]]" fade="edges" />
        <h2 class="text-3xl font-semibold">Mark what matters</h2>
        <p class="max-w-md text-muted-foreground">A few filled squares give the eye somewhere to land.</p>
    </section>
</template>
```

## Dashed

`dashed` draws short dashes. Pass your own pattern, such as `'6 3'`, for longer ones:

```vue
<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid dashed fade="center" />
        <h2 class="text-3xl font-semibold">Sketch it first</h2>
        <p class="max-w-md text-muted-foreground">Dashed lines feel lighter, like a plan still being drawn.</p>
    </section>
</template>
```

## Colour

A colour class and a higher `opacity` make the grid part of the brand:

```vue
<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid class="text-primary" :opacity="0.25" fade="bottom" />
        <h2 class="text-3xl font-semibold">Built on a grid</h2>
        <p class="max-w-md text-muted-foreground">The lines take the primary colour and fade towards the top.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `lineGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `size` | The width and height of each square, in pixels. | `40` |
| `squares` | Squares to fill in, as [column, row] counted from 0 at the top left. | None |
| `dashed` | Dashed lines. true gives short dashes, or pass your own, such as '4 2'. | `false` |
| `opacity` | How strong the lines are, from 0 to 1. Filled squares are half as strong. | `0.14` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

It does not move, so it looks the same with every motion setting.
