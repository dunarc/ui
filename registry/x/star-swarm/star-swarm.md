# XStarSwarm

Glowing specks that drift slowly and gather around the pointer, for a hero that answers when someone moves over it:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm />
        <h2 class="text-3xl font-semibold">Bring your team together</h2>
        <p class="max-w-md text-muted-foreground">Messages, files and tasks in one place everyone can find.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

Stars near the pointer are pulled towards it and glow brighter, even over the heading and buttons on top. `fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Push away

`pull="repel"` pushes stars away from the pointer, and `strength` and `reach` set how hard and how far:

```vue
<script setup lang="ts">
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm pull="repel" :strength="120" :reach="140" />
        <h2 class="text-3xl font-semibold">Make some room</h2>
        <p class="max-w-md text-muted-foreground">The stars scatter as the pointer comes near.</p>
    </section>
</template>
```

## Collisions

Stars pass through each other by default. `collide="bounce"` bounces them apart, and `collide="merge"` joins two into a bigger star:

```vue
<script setup lang="ts">
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm collide="merge" :count="120" />
        <h2 class="text-3xl font-semibold">Stronger together</h2>
        <p class="max-w-md text-muted-foreground">Stars that touch become one, and a new one appears.</p>
    </section>
</template>
```

## Colour

A colour class, `size` and `glow` change how the stars look:

```vue
<script setup lang="ts">
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm class="text-primary" :size="3" :glow="25" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">Larger stars with a wider glow.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `starSwarm` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `count` | How many stars. | `75` |
| `size` | The largest star's extra radius, in pixels. Each is 1 pixel plus up to this. | `2` |
| `opacity` | How strong the stars are, from 0 to 1. | `0.75` |
| `glow` | How far a star's glow spreads near the pointer, in pixels. | `15` |
| `speed` | How fast the stars drift, in pixels per sixtieth of a second. | `0.3` |
| `reach` | How close to the pointer a star feels it, in pixels. | `100` |
| `pull` | attract pulls stars to the pointer, repel pushes them away. | `attract` |
| `strength` | How strongly the pointer pulls or pushes. | `75` |
| `collide` | What stars do when they touch: pass through, bounce apart, or merge into a bigger star. | `none` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the stars stay in place and do not follow the pointer. It stops drawing while it is scrolled out of view or the tab is hidden.
