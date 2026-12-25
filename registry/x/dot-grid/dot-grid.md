# XDotGrid

Dots in an even grid behind a section, a quiet texture for a hero, a sign-up panel or an empty page:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid fade="center" />
        <h2 class="text-3xl font-semibold">Run every shop from one place</h2>
        <p class="max-w-md text-muted-foreground">Stock, orders and payments side by side, whether you sell from one shop or ten.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

`fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

Text over the dots is harder to read than it looks. Turn on `scrim` to clear a soft area in the middle, in the page's own colour, so centred content sits on clean ground. The [Patterns](/docs/patterns) page has an example.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Glow

With `glow`, some of the dots near the middle shine and slowly breathe:

```vue
<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid glow fade="center" class="text-primary" />
        <h2 class="text-3xl font-semibold">Your launch, lit up</h2>
        <p class="max-w-md text-muted-foreground">About one dot in twelve glows, more of them towards the middle.</p>
    </section>
</template>
```

## Size and spacing

`gap` is the space between the dots and `size` is their radius, both in pixels:

```vue
<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid :gap="24" :size="1.5" fade="edges" />
        <h2 class="text-3xl font-semibold">Fewer, larger dots</h2>
        <p class="max-w-md text-muted-foreground">A wider grid reads as calmer behind long text.</p>
    </section>
</template>
```

## Fade

Here the dots stay at the top and fade out before the text:

```vue
<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid fade="top" :opacity="0.5" />
        <h2 class="text-3xl font-semibold">Ready when you are</h2>
        <p class="max-w-md text-muted-foreground">The words sit on a clean background below the dots.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `dotGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `gap` | Space between the dots, in pixels. | `16` |
| `size` | Radius of each dot, in pixels. | `1` |
| `opacity` | How strong the dots are, from 0 to 1. | `0.35` |
| `glow` | Some dots near the middle glow and slowly breathe. | `false` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `glow`, the glowing dots breathe in and out. With `motion: 'none'`, or when the visitor asks for reduced motion, they stay lit and still.
