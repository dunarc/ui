# XReveal

Content that fades, blurs or slides in as it scrolls into view, for landing pages and the sections of a long page.

```vue
<script setup lang="ts">
import { XReveal } from '@/components/x/reveal';
</script>

<template>
    <XReveal>
        <h2 class="text-2xl font-semibold">Get paid on time</h2>
    </XReveal>
</template>
```

It plays once, the first time the content comes into view. It starts hidden, so keep it for content below the first screen: what people see on arrival should already be there.

## Effects

| Effect | How it comes in |
| --- | --- |
| `up` | Rises into place. The default |
| `down`, `left`, `right` | Moves into place from the other side |
| `fade` | Fades in where it is |
| `blur` | Comes into focus while it rises a little |
| `scale` | Grows a little into place |

```html
<XReveal effect="blur">Comes into focus</XReveal>
<XReveal effect="left">Slides in from the right</XReveal>
```

## One after another

Give each item a little more `delay`, in seconds, and a row of cards comes in one after another:

```html
<div class="grid gap-4 sm:grid-cols-3">
    <XReveal v-for="(feature, index) in features" :key="feature.title" :delay="index * 0.1" class="rounded-card border border-border bg-card p-6">
        {{ feature.title }}
    </XReveal>
</div>
```

## Every time

`repeat` plays it again each time the content comes back into view.

```html
<XReveal repeat>Plays each time</XReveal>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `effect` | `up`, `down`, `left`, `right`, `fade`, `blur` or `scale` | `up` |
| `delay` | Seconds to wait before it plays | `0` |
| `repeat` | Plays again each time it comes back into view | `false` |
| `class` | Classes for the wrapper | |

## Accessibility

Screen readers read the content whether it has played or not, and the keyboard reaches everything inside it.

## Motion

How far it travels and how long it takes follow the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the content is simply there.
