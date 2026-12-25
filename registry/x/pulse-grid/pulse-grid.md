# XPulseGrid

Grid lines with squares that light up and fade in turn, so a hero feels alive without pulling attention from the words:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid fade="center" />
        <h2 class="text-3xl font-semibold">Your numbers, live</h2>
        <p class="max-w-md text-muted-foreground">Sales, stock and visitors update the moment they change.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

Each square lights up, fades, waits for `pause` seconds and lights up again somewhere else. `fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it.

## Count and timing

`count` is how many squares are lit at once, `duration` is how long each one glows, and `pause` the wait before the next:

```vue
<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid :count="12" :duration="6" :pause="2" fade="edges" />
        <h2 class="text-3xl font-semibold">Slow and steady</h2>
        <p class="max-w-md text-muted-foreground">Fewer squares with a longer glow feel calm.</p>
    </section>
</template>
```

## Smaller squares

`size` changes the grid, and `squareOpacity` how bright a lit square gets:

```vue
<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid :size="24" :count="50" :square-opacity="0.25" class="text-primary" fade="center" />
        <h2 class="text-3xl font-semibold">A busy floor</h2>
        <p class="max-w-md text-muted-foreground">More, smaller squares in the primary colour.</p>
    </section>
</template>
```

## Dashed

`dashed` draws the lines in short dashes:

```vue
<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid dashed fade="bottom" />
        <h2 class="text-3xl font-semibold">Still being built</h2>
        <p class="max-w-md text-muted-foreground">The squares light up inside dashed lines.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `pulseGrid` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `size` | The width and height of each square, in pixels. | `40` |
| `count` | How many squares are lit at a time. | `30` |
| `duration` | Seconds a square takes to light up and fade again. | `4` |
| `pause` | Seconds before a square lights up again somewhere else. | `0.5` |
| `opacity` | How strong the lines are, from 0 to 1. | `0.14` |
| `squareOpacity` | How strong a lit square gets, from 0 to 1. | `0.15` |
| `dashed` | Dashed lines. true gives short dashes, or pass your own, such as '4 2'. | `false` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the squares stay lit in place and do not move.
