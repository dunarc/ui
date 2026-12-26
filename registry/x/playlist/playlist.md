# XPlaylist

A list of lessons, episodes or chapters beside a player. It shows what plays, what is done and what is still locked.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XPlaylist } from '@/components/x/playlist';

const current = ref(2);
const playing = ref(false);

const lessons = [
    { title: 'Why photos matter', time: 250, done: true },
    { title: 'What you need', time: 205, done: true },
    { title: 'How to photograph a home', time: 300 },
    { title: 'Editing on your phone', time: 400 },
    { title: 'Your first paid job', time: 495, locked: true },
];
</script>

<template>
    <XPlaylist v-model="current" v-model:playing="playing" :items="lessons" />
</template>
```

`v-model` is the item that is open, from 0. A press opens an item and sets `playing`, so give the player beside it the same `v-model:playing`. [Audio player](/components/audio-player) and [Video player](/components/video-player) show it in use.

A press on a locked item sends `locked` with its place, so you can say how to open it, such as with a plan.

## With pictures

An `image` takes the place of the number, and `description` goes under the title:

```html
<XPlaylist v-model="current" :items="rooms" />
```

## Chips

For a few short names, `chips` go on one line and wrap:

```html
<XPlaylist v-model="current" variant="chips" :items="rooms" />
```

## Your own player

`usePlayer` is what both players are built on. It follows an audio or video element, and gives you its state and ways to change it:

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { formatTime, usePlayer } from '@/components/x/playlist';

const media = useTemplateRef<HTMLAudioElement>('media');
const time = ref(0);
const playing = ref(false);
const src = '/episodes/12.mp3';

const { length, toggle, on } = usePlayer({ media, time, playing, source: () => src });
</script>

<template>
    <audio ref="media" :src="src" preload="metadata" v-on="on" />
    <button type="button" @click="toggle">{{ playing ? 'Pause' : 'Play' }}, {{ formatTime(time) }} of {{ formatTime(length) }}</button>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | `{ title, description, image, time, number, done, locked }` for each | |
| `v-model` | The item that is open, from 0. `-1` is none | `-1` |
| `v-model:playing` | The open item plays, and its bars move | `false` |
| `variant` | `list` or `chips` | `list` |
| `labels` | Words for screen readers, `{ list, done, locked }` | |
| `@pick` | An item was pressed, also the open one | |
| `@locked` | A locked item was pressed | |

`time` is seconds or your own words. `number` takes the place of the item's number in the list, and `false` leaves it out. Set the defaults for the whole app with `playlist` in your [project settings](/docs/settings).

## Accessibility

It is a list of buttons, and the open one is marked as the current one. "Done" and "locked" are read out after the title. Give the list a name with `labels`, such as `{ list: 'Lessons' }`.
