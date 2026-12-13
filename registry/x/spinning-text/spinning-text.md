# XSpinningText

Words turning in a ring, for a badge that catches the eye, such as "new", "open every day" or a link that asks people to scroll.

```vue
<script setup lang="ts">
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <XSpinningText text="learn more • earn more • grow more •" class="text-sm font-medium" />
</template>
```

The letters are spread evenly around the ring, which turns once every ten seconds. End the text with a separator, such as ` • `, so the end and the start do not run into each other. The ring takes its own room on the page, as wide as the circle.

## Reverse

`reverse` turns it the other way. `duration` is the seconds for one turn, and `radius` sets the size of the ring:

```vue
<script setup lang="ts">
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <XSpinningText text="learn more • earn more • grow more •" reverse :duration="4" :radius="6" class="text-2xl" />
</template>
```

## Something in the middle

Anything inside stays still in the middle of the ring, such as an icon, a logo or a button. With `pause-on-hover`, the ring stops while the pointer is over it, so it is easy to read before clicking:

```vue
<script setup lang="ts">
import { ArrowDown } from '@dunarc/icons';
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <XSpinningText text="SCROLL TO SEE MORE • SCROLL TO SEE MORE •" :radius="7" pause-on-hover class="text-xs font-semibold text-muted-foreground">
        <a href="#plans" aria-label="See the plans" class="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <ArrowDown class="size-5" />
        </a>
    </XSpinningText>
</template>
```

## Size

`radius` is counted in character widths of the ring's font, so the ring grows with the text size. Longer text needs a larger radius, or the letters crowd together:

```vue
<script setup lang="ts">
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-10">
        <XSpinningText text="NEW • NEW • NEW •" :radius="3" class="text-xs font-semibold text-primary-ink" />
        <XSpinningText text="open every day • open every day •" :radius="5" class="text-base" />
        <XSpinningText text="free delivery in Lagos • free delivery in Lagos •" :radius="7" :duration="20" class="text-lg font-medium" />
    </div>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | The words around the ring | Required |
| `duration` | Seconds for one full turn | `10` |
| `reverse` | Turns anticlockwise | `false` |
| `radius` | The size of the ring, in character widths | `5` |
| `pause-on-hover` | Stops turning while the pointer is over it | `false` |
| `as` | The element | `span` |
| `class` | Classes for the ring, such as the text size and colour | |

## Accessibility

Screen readers read the words once, in order, not letter by letter. A button or link in the middle needs its own label, as `aria-label` does above. Keep the words short and say the same thing somewhere still on the page if it matters, because moving text is hard for some people to read.

## Motion

Its speed follows the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the ring stays still and the words can still be read around it.
