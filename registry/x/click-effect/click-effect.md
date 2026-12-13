# XClickEffect

A ring or a burst of sparks where someone clicks or taps, so a press on a large area feels answered.

```vue
<script setup lang="ts">
import { XClickEffect } from '@/components/x/click-effect';
</script>

<template>
    <XClickEffect class="rounded-card border border-border bg-card p-6">
        <p class="font-medium">Tap to check in</p>
    </XClickEffect>
</template>
```

It plays where the pointer went down and removes itself when it ends. The click goes through at once, so buttons and links inside work as usual.

## Burst

`variant="burst"` sends eight sparks out from the point, for a small celebration such as a like:

```vue
<script setup lang="ts">
import { Heart } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XClickEffect } from '@/components/x/click-effect';

const liked = ref(false);
</script>

<template>
    <XClickEffect variant="burst" color="var(--chart-5)" class="inline-flex rounded-full">
        <XButton icon shape="pill" severity="secondary" :aria-pressed="liked" aria-label="Like" @click="liked = !liked">
            <Heart :class="['size-4', liked && 'fill-current text-(--chart-5)']" />
        </XButton>
    </XClickEffect>
</template>
```

Give the wrapper the same corners as the button, here `rounded-full`, and `inline-flex` so it is only as big as the button.

## Colour and size

The ring and sparks are your brand colour unless you pass `color`. `size` is how far they reach, in pixels across:

```vue
<script setup lang="ts">
import { XClickEffect } from '@/components/x/click-effect';

const tile = 'flex size-32 items-center justify-center rounded-card border border-border bg-card p-4 text-center text-sm text-muted-foreground select-none';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-4">
        <XClickEffect :class="tile">The brand colour, 48 pixels</XClickEffect>
        <XClickEffect color="var(--success-ink)" :size="96" :class="tile">Green, 96 pixels</XClickEffect>
        <XClickEffect variant="burst" color="var(--chart-2)" :size="120" :class="tile">Orange sparks, 120 pixels</XClickEffect>
    </div>
</template>
```

## In a list

With `as="li"`, each row of a list answers the tap. Add `overflow-hidden` so the ring stays inside its row:

```vue
<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { ref } from 'vue';
import { XClickEffect } from '@/components/x/click-effect';

const tasks = ref([
    { id: 1, title: 'Add your logo', done: true },
    { id: 2, title: 'Connect your bank', done: false },
    { id: 3, title: 'Invite your team', done: false },
]);
</script>

<template>
    <ul class="w-full max-w-sm divide-y divide-border overflow-hidden rounded-card border border-border">
        <XClickEffect v-for="task in tasks" :key="task.id" as="li" color="var(--success-ink)" :size="72" class="overflow-hidden">
            <button
                type="button"
                :aria-pressed="task.done"
                class="flex w-full items-center gap-3 px-4 py-3 text-start text-sm hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                @click="task.done = !task.done"
            >
                <span :class="['flex size-5 shrink-0 items-center justify-center rounded-full border', task.done ? 'border-success-ink bg-success-ink text-background' : 'border-border-strong']">
                    <Check v-if="task.done" class="size-3" />
                </span>
                <span :class="task.done && 'text-muted-foreground line-through'">{{ task.title }}</span>
            </button>
        </XClickEffect>
    </ul>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `variant` | `ring`, or `burst` for sparks | `ring` |
| `color` | Any CSS colour | The brand colour |
| `size` | How far it reaches, in pixels across | `48` |
| `as` | The element | `div` |
| `class` | Classes for the area | |

## Accessibility

The ring is decoration, hidden from screen readers. It answers the pointer only. Keep the result of the click visible in words too.

## Motion

Its length follows the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, nothing plays.
