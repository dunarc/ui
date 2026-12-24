# XStripes

Thin diagonal stripes behind a section, for a banner, an empty spot waiting for a picture, or a panel that should look set apart:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStripes fade="edges" />
        <h2 class="text-3xl font-semibold">Something new is coming</h2>
        <p class="max-w-md text-muted-foreground">Sign up and we will tell you the day it opens.</p>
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

## Direction

Stripes lean like a backslash by default. `direction="right"` leans them the other way:

```vue
<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStripes direction="right" :gap="14" fade="center" />
        <h2 class="text-3xl font-semibold">Leaning the other way</h2>
        <p class="max-w-md text-muted-foreground">Wider gaps keep the stripes in the background.</p>
    </section>
</template>
```

## Dashed

`dashed` draws long dashes, or pass your own pattern such as `'2 6'` for dots:

```vue
<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStripes dashed :width="2" fade="edges" />
        <h2 class="text-3xl font-semibold">Under construction</h2>
        <p class="max-w-md text-muted-foreground">Thicker dashed stripes read like tape across a doorway.</p>
    </section>
</template>
```

## Placeholder

Stripes in a small box mark a spot that is still empty, such as a picture not yet uploaded:

```vue
<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-48 w-full max-w-sm flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-dashed border-border px-6 text-center">
        <XStripes :gap="8" :opacity="0.25" />
        <h3 class="font-medium">No picture yet</h3>
        <p class="text-sm text-muted-foreground">Drop a photo of the product here.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `stripes` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `gap` | Space between the lines, in pixels. | `10` |
| `direction` | left leans the lines like \, right like /. | `left` |
| `dashed` | Dashed lines. true gives long dashes, or pass your own, such as '8 4'. | `false` |
| `opacity` | How strong the lines are, from 0 to 1. | `0.18` |
| `width` | Line thickness, in pixels. | `1` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

It does not move, so it looks the same with every motion setting.
