# XAudioPlayer

Plays an episode, a recording or a voice note, with the shape of the sound to press on.

```vue
<script setup lang="ts">
import { XAudioPlayer } from '@/components/x/audio-player';
</script>

<template>
    <XAudioPlayer
        src="/episodes/12.mp3"
        eyebrow="Episode 12"
        title="Pricing your first product"
        description="With Grace Nwosu and Tunde Bello"
        cover="/episodes/12.webp"
    />
</template>
```

`v-model:time` is where the sound is, in seconds. Change it to go to another moment. `v-model:playing` starts and stops it from outside. Only one player with sound plays at a time.

## Small until you press it

`compact` is small, and play works at once. A press on the picture or the title opens it: the controls move below, and the times, the speed and the download come in. `v-model:open` opens it from outside:

```html
<XAudioPlayer variant="compact" src="/media/market.mp3" title="Market day" description="Kola Stores" cover="/images/shop/ankara.webp" />
<XAudioPlayer variant="compact" :wave="false" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" cover="/images/places/lagoon.webp" />
```

## Without the wave

With `:wave="false"` a plain line takes its place. Use it for long recordings, and for files on another site that doesn't let yours read them:

```html
<XAudioPlayer :wave="false" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" />
```

## On one line

For a list, a table or a form:

```html
<XAudioPlayer variant="inline" src="/media/market.mp3" title="Market day" :length="26" />
<XAudioPlayer variant="inline" src="/media/lagoon.mp3" title="Low tide" :length="32" />
```

## Voice notes

`note` goes in a chat, and `own` is for the ones from the person looking at it. The length shows first, then the time as it plays:

```html
<XAudioPlayer variant="note" src="/media/market.mp3" title="Voice note from Ada" />
<XAudioPlayer variant="note" own src="/media/shop-jingle.mp3" title="Your voice note" class="self-end" />
```

A recording made in the browser may not know how long it is. Give it as `length`, in seconds.

## Several in a row

Put an [XPlaylist](/components/playlist) in the card. Change `src` when `end` is sent, and the next one plays by itself:

```html
<XAudioPlayer
    v-model:playing="playing"
    :src="tune.src"
    :title="tune.title"
    description="Kola Stores"
    :cover="tune.cover"
    @end="current = (current + 1) % tunes.length"
>
    <XPlaylist v-model="current" v-model:playing="playing" :items="tunes" />
</XAudioPlayer>
```

```ts
const current = ref(0);
const playing = ref(false);
const tune = computed(() => tunes[current.value]);
```

## At the bottom of the screen

`bar` stays at the bottom while people read other pages. Put it in your layout, outside the page, so it keeps playing between visits. A press on the title opens the whole player, and the cross sends `close`:

```html
<XAudioPlayer v-if="shown" variant="bar" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" cover="/images/places/lagoon.webp" class="absolute" @close="shown = false" />
```

This one has `class="absolute"`, to stay inside the example.

## The shape of the sound

The browser reads the file once it is nearly in view and works out the bars, for files up to 15 MB. Until then, made-up bars stand in. To save people the download, work them out once when the file is uploaded and save them with it:

```ts
import { readPeaks } from '@/components/x/audio-player';

const peaks = await readPeaks(file);
```

Then give them back as `peaks`. They are 200 numbers from 0 to 1.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `src` | Address of the file | |
| `title` | What it is | |
| `description` | Under the title | |
| `eyebrow` | Over the title, on a card | |
| `cover` | A square picture. There is a `cover` slot too | |
| `variant` | `card`, `compact`, `inline`, `note` or `bar` | `card` |
| `v-model:time` | Seconds from the start | `0` |
| `v-model:playing` | It is playing | `false` |
| `v-model:open` | A compact player or a bar shows everything | `false` |
| `wave` | Shows the shape of the sound | `true` |
| `peaks` | The shape, as numbers from 0 to 1 | Read from the file |
| `length` | Seconds, until the file is read | |
| `own` | A voice note from the person looking at it | `false` |
| `download` | A button that saves the file, or the name to save it under | `true` |
| `autoplay` | Starts by itself, where the browser allows it | `false` |
| `loop` | Goes round | `false` |
| `preload` | What loads before play: `none`, `metadata` or `auto` | `metadata` |
| `speeds` | Speeds to go through | `[0.75, 1, 1.25, 1.5, 2]` |
| `remember-speed` | Keeps the speed for the next file, on this device | `true` |
| `step` | Seconds that back and forward move | `15` |
| `labels` | The words on it, such as `{ download: 'Save' }` | |
| `@end` | It has played to the end | |
| `@close` | The cross on a bar was pressed | |

`play()`, `pause()` and `seek(seconds)` are there on a template ref. Set the defaults for the whole app with `audioPlayer` in your [project settings](/docs/settings).

## Accessibility

The wave and the line are one slider that reads out the time. The arrow keys move five seconds, Page Up and Page Down fifteen, and Home and End go to the start and the end. When a file doesn't load, the message is read out, with a button to try again.

## Motion

A compact player glides open with the spring of your [motion setting](/docs/motion). With `motion: 'none'`, or when the visitor asks for less motion, it opens at once.
