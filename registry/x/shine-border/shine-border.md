# XShineBorder

A light that runs slowly round the border of a card, to draw the eye to one thing, such as the plan you recommend.

```vue
<script setup lang="ts">
import { XShineBorder } from '@/components/x/shine-border';
</script>

<template>
    <XShineBorder class="bg-card p-6">
        <h3 class="font-semibold">Pro</h3>
        <p class="text-sm text-muted-foreground">For growing teams.</p>
    </XShineBorder>
</template>
```

It has the corners of a card, `rounded-card`. Give it another corner class and the light follows it. Use one per screen: a second shining border makes neither stand out.

## Colours

The light is your brand colour. Pass another colour, or several, which follow each other round the border:

```html
<XShineBorder color="var(--chart-3)" class="bg-card p-6">One colour</XShineBorder>
<XShineBorder :color="['var(--chart-1)', 'var(--chart-7)', 'var(--chart-5)']" class="bg-card p-6">Several colours</XShineBorder>
```

## Speed and width

`duration` is the seconds for one turn, and `width` the line in pixels.

```html
<XShineBorder :duration="4" :width="2" class="bg-card p-6">Faster and wider</XShineBorder>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `color` | One colour, or a list that follows each other | The brand colour |
| `duration` | Seconds for one turn | `8` |
| `width` | The line, in pixels | `1` |
| `as` | The element, such as `section` or `li` | `div` |
| `class` | Classes for the box, such as padding, background and corners | |

## Accessibility

The light is decoration, hidden from screen readers. Say in words why the card matters, such as "Recommended".

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the light is not shown and the box keeps its plain look.
