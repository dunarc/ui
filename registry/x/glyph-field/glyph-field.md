# XGlyphField

A field of small characters lit by slow drifting glows, with a trail of light behind the pointer and a ring that spreads from each click:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField />
        <h2 class="text-3xl font-semibold">Built for developers</h2>
        <p class="max-w-md text-muted-foreground">A clean API, webhooks and SDKs for every language you use.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
```

It fills the nearest parent with `relative` and sits behind everything in it. Give that parent `isolate`, so the layer stays behind its content and not behind the page, and `overflow-hidden` for rounded corners. It never takes a click, so links and buttons on top work as before.

The pointer and clicks work anywhere over that parent, even over the heading and buttons on top. `fade` keeps it visible in the `center`, away from the `edges`, or only at the `top` or `bottom`, and lets the rest fade out.

It draws in the text colour, so it follows light and dark mode, and a class such as `text-primary` changes it. It is drawn with WebGL, and shows nothing where WebGL is not available.

## Characters

`characters` is the set to pick from, and `fontSize` their size in pixels:

```vue
<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField characters="01" :font-size="14" />
        <h2 class="text-3xl font-semibold">Ones and zeros</h2>
        <p class="max-w-md text-muted-foreground">Only two characters, a little larger.</p>
    </section>
</template>
```

## Colour

`glow` colours the characters with any CSS colour, and `dim` is how much of the field shows where no light falls:

```vue
<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField glow="var(--primary)" :dim="0.12" fade="center" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">More of the field shows between the glows.</p>
    </section>
</template>
```

## Without the pointer

With `:interactive="false"`, only the drifting glows light the field:

```vue
<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField :interactive="false" fade="edges" />
        <h2 class="text-3xl font-semibold">Just the glow</h2>
        <p class="max-w-md text-muted-foreground">The pointer leaves no trail and clicks send no rings.</p>
    </section>
</template>
```

## Props

Set any of them for the whole app with `glyphField` in `config.ts`. A prop on the component still wins.

| Prop | Purpose | Default |
| --- | --- | --- |
| `fontSize` | The size of the characters, in pixels. | `10` |
| `characters` | The characters to pick from. | Capital letters, digits and symbols |
| `glow` | The colour of the light. By default the text colour. | The text colour |
| `dim` | How much of the field shows where no light falls, from 0 to 1. | `0.06` |
| `interactive` | The pointer leaves a trail of light, and a click sends a ring out. | `true` |
| `fade` | Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. | `none` |
| `scrim` | Clears a soft area in the middle, so text over the background stays easy to read. | `false` |
| `class` | Classes for the layer, such as a colour | |

## Accessibility

It is hidden from screen readers and never takes the pointer from the content on top. Check that text over it is still easy to read, and use `fade` to keep the busy part away from a heading.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the field shows one still frame, with no trail or rings. It stops drawing while it is scrolled out of view or the tab is hidden.
