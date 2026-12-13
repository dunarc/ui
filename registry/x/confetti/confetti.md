# useXConfetti

Confetti for a moment worth celebrating, such as a first sale or a finished setup. It bursts from a button or across the whole screen, in your chart colours.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();
</script>

<template>
    <XButton @click="fireFrom($event.currentTarget)">Publish the shop</XButton>
</template>
```

`fireFrom(element)` bursts from the middle of an element. Keep it for real successes: confetti on every save soon feels like noise.

## Whole screen

`fire()` bursts from the middle of the screen:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fire } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fire()">Celebrate</XButton>
</template>
```

## After a request

Fire it when the work has succeeded, not when the button is pressed:

```ts
const { fire } = useXConfetti();

async function launch(): Promise<void> {
    await router.post('/shop/launch');
    fire();
}
```

## Fireworks

`fireworks()` sends bursts from random places in the top half of the screen for three seconds, getting smaller towards the end. Pass a number of seconds to change how long:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireworks } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fireworks()">Fireworks</XButton>
</template>
```

## Side cannons

`sideCannons()` fires two streams from the bottom corners towards the middle for two seconds. It suits a big moment, such as a finished setup:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { sideCannons } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="sideCannons()">Side cannons</XButton>
</template>
```

Both take the same options as `fire()` after the seconds, such as `fireworks(5, { colors: ['#ffd700', '#ffffff'] })`, and finish when the last burst has been sent.

## Stars

`shapes: ['star']` throws stars instead of paper. With no gravity they float out and fade, and three quick bursts feel like a sparkle:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();

/** Three quick bursts of gold stars that float instead of falling. */
function stars(button: EventTarget | null): void {
    const options = { shapes: ['star' as const], colors: ['#ffe400', '#ffbd00', '#e89400'], spread: 360, startVelocity: 20, gravity: 0, decay: 0.94, ticks: 60, scalar: 1.2 };

    for (const delay of [0, 120, 240]) {
        setTimeout(() => fireFrom(button, options), delay);
    }
}
</script>

<template>
    <XButton severity="secondary" @click="stars($event.currentTarget)">Five stars</XButton>
</template>
```

## Emoji

`emoji` throws one or more emoji, or any short text. They keep their own colours and are drawn twice the size of paper; change that with `scalar`:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fireFrom($event.currentTarget, { emoji: ['🎉', '🥳'], particleCount: 30 })">Party</XButton>
</template>
```

## Options

Every function takes the options of [canvas-confetti](https://github.com/catdad/canvas-confetti), such as how many pieces, how wide they spread and their colours:

```ts
fire({ particleCount: 200, spread: 120, origin: { y: 0.3 } });
fireFrom(button, { colors: ['#ffd700', '#ffffff'] });
```

| Option | Purpose | Default |
| --- | --- | --- |
| `particleCount` | How many pieces | `90`, or `50` from an element |
| `spread` | How wide, in degrees | `70`, or `60` from an element |
| `startVelocity` | How fast they leave | `38`, or `28` from an element |
| `origin` | Where they start, from `{ x: 0, y: 0 }` at the top left to `{ x: 1, y: 1 }` | The middle |
| `colors` | Any CSS colours | The chart colours |
| `shapes` | `square`, `circle` or `star` | Squares and circles |
| `emoji` | Emoji or short text to throw instead, one or a list | |
| `scalar` | How big each piece is | `1`, or `2` for emoji |

## Functions

| Function | Purpose |
| --- | --- |
| `fire(options)` | One burst from the middle of the screen |
| `fireFrom(element, options)` | One burst from the middle of an element, or an event's `currentTarget` |
| `fireworks(seconds, options)` | Random bursts across the top half of the screen, for 3 seconds by default |
| `sideCannons(seconds, options)` | Streams from both bottom corners, for 2 seconds by default |

## Loading

The confetti code is downloaded the first time it fires, so pages that never celebrate do not load it.

## Motion

Nothing fires with `motion: 'none'`, or when the visitor asks for reduced motion, and fireworks and side cannons stop at once. Never put a message only in confetti: show the success in words too, such as a toast.
