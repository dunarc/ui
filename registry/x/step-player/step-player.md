# XStepPlayer

Moves through a few steps by itself, and shows how long is left on each. Use it for a tour of a product, a row of photos or the features on a landing page.

```vue
<script setup lang="ts">
import { XStepPlayer } from '@/components/x/step-player';

const rooms = [
    { title: 'The front', description: 'Two floors, with parking for three cars.', photo: '/photos/front.webp' },
    { title: 'Kitchen', description: 'A long island with room for four.', photo: '/photos/kitchen.webp' },
];
</script>

<template>
    <XStepPlayer :steps="rooms" :labels="{ player: 'House tour' }">
        <template #default="{ index }">
            <img :src="rooms[index].photo" :alt="rooms[index].title" class="aspect-video w-full rounded-card object-cover" />
        </template>
        <template #caption="{ step }">
            <p class="font-semibold">{{ step?.title }}</p>
        </template>
    </XStepPlayer>
</template>
```

The default slot is what the step shows, and `caption` sits beside the controls. It waits while the pointer or the keyboard is on the content. A swipe goes to the next step or back.

It starts when someone presses Play. Set `autoplay` to start by itself, and `loop` to go round. `v-model` is the step that is open, from 0, and `v-model:playing` starts and stops it from outside.

## On a picture

With `overlay`, the controls lie on the content, light on dark:

```html
<XStepPlayer v-slot="{ index }" overlay loop :steps="photos.length" :labels="{ player: 'Photos of the house' }">
    <img :src="photos[index]" alt="The house from outside" class="aspect-video w-full rounded-card object-cover" />
</XStepPlayer>
```

## Stories

Bars along the top, as in stories on a phone. A tap on either side of the picture moves back or on:

```html
<XStepPlayer v-slot="{ index }" overlay variant="bars" class="overflow-hidden rounded-card" :steps="photos.length" :labels="{ player: 'Today in the kitchen' }">
    <img :src="photos[index]" alt="A dish from today's menu" class="aspect-9/14 w-full object-cover" />
</XStepPlayer>
```

## A list

Each step has a title, and the open one shows its `description`:

```html
<XStepPlayer variant="list" autoplay loop :steps="steps" :labels="{ player: 'How it works' }" />
```

## By hand

Without `controls` nothing plays, and people step through themselves. When there are more than seven steps, only the nearest dots show, with a count beside them:

```html
<XStepPlayer v-model="step" arrows :controls="false" :steps="14" class="w-auto" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `steps` | `{ title, description }` for each step, or only how many there are | |
| `v-model` | The open step, from 0 | `0` |
| `v-model:playing` | It is playing | `false` |
| `variant` | `dots`, `bars` or `list` | `dots` |
| `duration` | Milliseconds for each step | `5000` |
| `autoplay` | Starts by itself | `false` |
| `loop` | Goes back to the first step after the last | `false` |
| `pause-on-hover` | Waits while the pointer or the keyboard is on the content | `true` |
| `controls` | The play button | `true` |
| `arrows` | Back and next buttons | `false` |
| `overlay` | Lies over the content, light on dark | `false` |
| `show-count` | Writes "2 of 5" | With more steps than `max` |
| `max` | The most dots at once | `7` |
| `size` | `sm`, `md` or `lg` | `md` |
| `labels` | The words on it, such as `{ player, play, pause }` | |
| `@end` | The last step has played | |

Set the defaults for the whole app with `stepPlayer` in your [project settings](/docs/settings).

## Accessibility

The dots are one slider that says the number and title of the open step. Press or slide on them, or use the arrow keys, Home and End. In `bars` and `list`, each step is a button. While it plays, screen readers are left in peace, and when people step through by hand the new step is read out. Keep the play button when you set `autoplay`, so people can stop it.

## Motion

`autoplay` does nothing with `motion: 'none'`, or when the visitor asks for reduced motion. Play still works.
