# XHighlighter

A mark drawn by hand on a few words: a marker, an underline, a circle, a box, a bracket or a strike. It draws itself in when the page opens, like a pen on paper.

```vue
<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p>
        The <XHighlighter action="underline">Highlighter</XHighlighter> makes <XHighlighter :delay="600">important words</XHighlighter> stand out.
    </p>
</template>
```

It works inside a sentence, and follows the words when they wrap onto another line or the page changes size. The drawing is made with [rough-notation](https://roughnotation.com), which `npx dunarc add highlighter` installs.

## Marks

`action` chooses the mark. A `highlight` is a soft marker yellow that works in light and dark mode. The others use your brand colour:

```vue
<script setup lang="ts">
import { XHighlighter, type XHighlighterAction } from '@/components/x/highlighter';

const actions: XHighlighterAction[] = ['highlight', 'underline', 'box', 'circle', 'bracket', 'strike-through', 'crossed-off'];
</script>

<template>
    <ul class="grid grid-cols-2 gap-x-12 gap-y-6 sm:grid-cols-4">
        <li v-for="action in actions" :key="action" class="text-center">
            <XHighlighter :action="action">{{ action }}</XHighlighter>
        </li>
    </ul>
</template>
```

## One after another

`delay` waits that many milliseconds before drawing, so several marks in a paragraph draw in turn:

```vue
<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p class="max-w-md text-lg leading-relaxed">
        Invoices are <XHighlighter action="underline">sent the same day</XHighlighter>, paid <XHighlighter action="circle" :delay="700">twice as fast</XHighlighter>, and <XHighlighter :delay="1400">matched to your bank</XHighlighter> without any typing.
    </p>
</template>
```

## Colours

`color` takes any CSS colour, theme colours too. For a `highlight`, mix the colour with transparency so the words stay easy to read. `stroke-width` makes the lines thicker:

```vue
<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p class="max-w-md text-lg leading-relaxed">
        Your balance is <XHighlighter action="circle" color="var(--success-ink)">$12,400.00</XHighlighter>, with
        <XHighlighter action="underline" color="var(--destructive-ink)" :stroke-width="2">two invoices overdue</XHighlighter> and
        <XHighlighter color="color-mix(in oklab, var(--chart-1) 35%, transparent)">one payment on its way</XHighlighter>.
    </p>
</template>
```

## Show and hide

Turn `show` off to take the mark away, and on to draw it again, for example to point at a field after a mistake:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XHighlighter } from '@/components/x/highlighter';
import { XSwitch } from '@/components/x/switch';

const marked = ref(true);
</script>

<template>
    <div class="flex flex-col items-center gap-6">
        <p class="text-lg">
            Delivery takes <XHighlighter action="box" :show="marked">two working days</XHighlighter>.
        </p>
        <XSwitch v-model="marked" label="Show the mark" />
    </div>
</template>
```

## When it scrolls into view

With `in-view`, the mark waits until it is on the screen, so people further down the page still see it drawn:

```html
<XHighlighter action="circle" in-view>three times faster</XHighlighter>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `action` | `highlight`, `underline`, `box`, `circle`, `bracket`, `strike-through` or `crossed-off` | `highlight` |
| `color` | Any CSS colour | Marker yellow, or the brand colour |
| `stroke-width` | The lines, in pixels | `1.5` |
| `duration` | Milliseconds to draw it | `600` |
| `delay` | Milliseconds to wait before drawing | `0` |
| `iterations` | Times each line is drawn. More looks rougher | `2` |
| `padding` | Pixels between the words and the mark | `8` for a circle, `5` for a box, `4` for a bracket, `2` for the rest |
| `brackets` | For `bracket`: `left`, `right`, `top` and `bottom` | `['left', 'right']` |
| `multiline` | Marks each line of wrapped words on its own | `true` |
| `in-view` | Draws when it scrolls into view | `false` |
| `show` | Off takes the mark away | `true` |
| `class` | Classes for the words | |

## Accessibility

The mark is a drawing and screen readers do not see it. If the marked words matter, say why in the text too, or wrap them in `<strong>` or `<del>` inside the Highlighter so the meaning is not lost.

## Motion

Its speed follows the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the mark is there at once, without being drawn in.
