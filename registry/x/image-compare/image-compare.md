# XImageCompare

Two pictures in one frame, with a line to drag between them. Use it for before and after, such as an edited photo, a repair or a new design.

```vue
<script setup lang="ts">
import { XImageCompare } from '@/components/x/image-compare';
</script>

<template>
    <XImageCompare before="/photos/room-raw.webp" after="/photos/room.webp" after-alt="A bright living room" />
</template>
```

Both pictures fill the frame, so use two of the same shape. `ratio` sets the shape of the frame, and `v-model` says where the line is, from 0 to 100.

Set `hint` and the line moves a little when it first comes into view, so people see that it slides.

## Up and down

```html
<XImageCompare :before="before" :after="after" after-alt="The living room after editing" orientation="vertical" />
```

On a phone, people drag the handle, so they can still scroll past the picture.

## Follow the mouse

The line goes where the mouse goes, with no dragging. A finger still drags. Change the words with `labels`, or leave them out with `:show-labels="false"`:

```html
<XImageCompare follow :before="before" :after="after" after-alt="The living room after editing" :labels="{ before: 'Raw', after: 'Edited' }" />
```

## More than pictures

Put anything in the `before` and `after` slots, such as one screen in light and dark:

```html
<XImageCompare :ratio="1.6" :labels="{ before: 'Light', after: 'Dark' }">
    <template #before>
        <div class="flex size-full flex-col items-center justify-end bg-neutral-100 pb-6 text-black">
            <p class="text-lg font-semibold sm:text-2xl">Your shop, day and night</p>
        </div>
    </template>
    <template #after>
        <div class="flex size-full flex-col items-center justify-end bg-neutral-900 pb-6 text-white">
            <p class="text-lg font-semibold sm:text-2xl">Your shop, day and night</p>
        </div>
    </template>
</XImageCompare>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `before`, `after` | The two pictures | |
| `before-alt`, `after-alt` | Describe them | `''` |
| `v-model` | Where the line is, from 0 to 100 | `50` |
| `orientation` | `horizontal` or `vertical` | `horizontal` |
| `follow` | The line follows the mouse | `false` |
| `hint` | The line moves a little when it first comes into view | `false` |
| `ratio` | Width divided by height | `1.5` |
| `show-labels` | Writes the two labels on the pictures | `true` |
| `labels` | `{ before, after, compare }` | |

Set the defaults for the whole app with `imageCompare` in your [project settings](/docs/settings).

## Accessibility

The handle is a slider with a name. The arrow keys move it, with Shift for bigger steps, and Home and End go to the edges.
