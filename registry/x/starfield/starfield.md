# XStarfield

Layers of stars that rise slowly, the near ones faster than the far ones, and lean away from the pointer for a feeling of depth:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarfield />
        <h2 class="text-3xl font-semibold">Reach further</h2>
        <p class="max-w-md text-muted-foreground">Sell to customers in every time zone from one shop.</p>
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

## Night sky

On a dark panel, white text makes white stars:

```vue
<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-neutral-950 px-6 text-center text-white">
        <XStarfield />
        <h2 class="text-3xl font-semibold">After hours</h2>
        <p class="max-w-md text-muted-foreground">Orders keep coming in while the shop is closed.</p>
    </section>
</template>
```

## Speed

`speed` is the seconds the nearest stars take to cross the sky once. The others take two and three times as long:

```vue
<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarfield :speed="20" fade="center" />
        <h2 class="text-3xl font-semibold">Faster</h2>
        <p class="max-w-md text-muted-foreground">The stars rise more than twice as fast.</p>
    </section>
</template>
```

## Parallax

`parallax` is how far the sky leans away from the pointer for each pixel it moves. `0` turns it off:

```vue
<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarfield :parallax="0.15" class="text-primary" />
        <h2 class="text-3xl font-semibold">Lean into it</h2>
        <p class="max-w-md text-muted-foreground">Move the pointer to see the sky shift.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `starfield` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `speed` | Seconds for the nearest stars to rise across the sky once. The others take two and three times as long. | `50` |
| `parallax` | How far the sky shifts away from the pointer, per pixel the pointer moves. 0 turns it off. | `0.05` |
| `opacity` | How strong the stars are, from 0 to 1. | `1` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the stars stand still and the sky does not follow the pointer.
