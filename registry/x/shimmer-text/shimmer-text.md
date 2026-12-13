# XShimmerText

Text with light or colour moving through it: a glint while something is working, a band of light on a "new" badge, or colours moving through a headline.

```vue
<script setup lang="ts">
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <XShimmerText :active="writing">{{ writing ? 'Writing…' : 'Write with AI' }}</XShimmerText>
</template>
```

The glint runs through the text without a pause, so people can see that work is still going on. When `active` turns off, it stays as plain text. XChatReasoning and XAiWriter already use it.

The light is made from the text colour itself, so it shows in light and dark mode, and on a brand-coloured button as well.

## Shiny

`variant="shiny"` keeps the letters muted and sends a narrow band of light across them now and then. It suits a badge that announces something new. `shine-width` sets how wide the band is, in pixels:

```vue
<script setup lang="ts">
import { ArrowRight, Sparkles } from '@dunarc/icons';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <a href="/whats-new" class="group inline-flex items-center gap-2 rounded-full border border-border bg-muted px-4 py-1.5 text-sm transition-colors hover:bg-accent">
        <Sparkles class="size-4 text-primary-ink" />
        <XShimmerText variant="shiny" :shine-width="80">Introducing AI summaries</XShimmerText>
        <ArrowRight class="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </a>
</template>
```

## Gradient

`variant="gradient"` moves two colours through the letters. They are orange and purple from your chart colours unless you choose others with `color-from` and `color-to`. `speed` makes it faster with a bigger number:

```vue
<script setup lang="ts">
import { ChevronRight, Rocket } from '@dunarc/icons';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <a href="/whats-new" class="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium">
            <Rocket class="size-4 text-primary-ink" />
            <span class="h-4 w-px bg-border" />
            <XShimmerText variant="gradient">Version 2 is here</XShimmerText>
            <ChevronRight class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </a>
        <XShimmerText variant="gradient" as="h3" color-from="var(--chart-3)" color-to="var(--chart-1)" :speed="2" class="text-4xl font-semibold tracking-tight">
            Fast gradient
        </XShimmerText>
    </div>
</template>
```

Keep gradient text for headlines and badges. In body text it is harder to read.

## Colours

The glint and the band take the text colour, so a text colour class is often all you need. To choose both colours, set `--x-shimmer-base` for the letters and `--x-shimmer-glint` for the light:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XShimmerText } from '@/components/x/shimmer-text';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-4">
        <XButton><XShimmerText>Generating</XShimmerText></XButton>
        <XShimmerText class="text-lg font-medium text-success-ink">Syncing your bank</XShimmerText>
        <XShimmerText class="text-lg font-medium" style="--x-shimmer-base: var(--muted-foreground); --x-shimmer-glint: var(--primary-ink)">Checking stock</XShimmerText>
    </div>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `variant` | `glint`, `shiny` or `gradient` | `glint` |
| `active` | Runs the effect. Off, it is plain text | `true` |
| `speed` | Faster with a bigger number. `2` is twice as fast | `1` |
| `shine-width` | For `shiny`: how wide the band of light is, in pixels | `100` |
| `color-from` | For `gradient`: the first colour | `var(--chart-2)` |
| `color-to` | For `gradient`: the colour in between | `var(--chart-7)` |
| `as` | The element, such as `p` or `h2` | `span` |
| `class` | Classes for the text | |

## Accessibility

The effect is only decoration. Screen readers read the text as it is, so tell them that work has started in a `role="status"` region, as XChatReasoning does. Check that gradient text has enough contrast with its background in both modes.

## Motion

Its speed follows the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, glint and shiny text keep their normal colour, and gradient text stays still.
