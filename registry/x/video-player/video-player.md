# XVideoPlayer

Plays a video with our own controls: chapters on the line, captions, speed, quality, picture in picture and full screen. It also plays YouTube and Vimeo.

```vue
<script setup lang="ts">
import { XVideoPlayer } from '@/components/x/video-player';
</script>

<template>
    <XVideoPlayer
        src="/videos/photograph-a-home.mp4"
        title="How to photograph a home"
        poster="/videos/photograph-a-home.webp"
        :length="300"
    />
</template>
```

The poster, one button and the length show first. Nothing loads until someone presses play. Then the controls leave after a moment, and any movement brings them back.

`v-model:time` is where the video is, in seconds. Change it to go to another moment. `v-model:playing` starts and stops it from outside.

## Captions

Give `tracks` a WebVTT file for each language. `default` turns one on from the start:

```html
<XVideoPlayer
    src="/media/lesson-720.mp4"
    title="How to photograph a home"
    poster="/images/homes/living-room.webp"
    :tracks="[{ src: '/media/lesson.en.vtt', lang: 'en', label: 'English', default: true }]"
/>
```

When the captions are on another site, that site has to allow yours, and the player needs `crossorigin="anonymous"`.

## Chapters

`chapters` splits the line, and names the part under the pointer. With an `image`, a small picture shows too. XVideoChapters lists them beside or under the video, and follows the same `time` and `playing`:

```html
<XVideoPlayer v-model:time="time" v-model:playing="playing" :src="lesson" title="How to photograph a home" :poster="poster" :chapters="chapters" />
<XVideoChapters v-model:time="time" v-model:playing="playing" :chapters="chapters" />
```

```ts
const chapters = [
    { start: 0, title: 'Start outside', image: '/videos/front.webp' },
    { start: 48, title: 'Living room', image: '/videos/living-room.webp' },
];
```

## Words to read along

XVideoTranscript makes a list from the captions. The line being said is marked, and a press goes to it. It can also take `lines` of your own, as `{ start, end, text }`:

```html
<XVideoTranscript v-model:time="time" v-model:playing="playing" src="/media/lesson.en.vtt" />
```

## Carry on

Save where people stop, and give it back as `resume`. They choose to carry on or to start again:

```html
<XVideoPlayer :src="lesson" title="How to photograph a home" :poster="poster" :resume="36" />
```

`pause` is a good moment to save. Watch `playing`, and send `time` when it turns false.

## Up next

With `next`, the end shows what follows, and the next one starts after five seconds. Change `src` when `next` is sent, and it plays by itself:

```html
<XVideoPlayer
    :src="lesson.src"
    :title="lesson.title"
    :poster="lesson.image"
    :next="lessons[current + 1]"
    @next="current++"
/>
```

```ts
const current = ref(0);
const lesson = computed(() => lessons[current.value]);
```

`next-delay` changes the seconds, and `0` waits for a press.

## Quality

Give `src` a file for each quality. Auto picks the smallest one that fills the player, so a phone doesn't load a picture made for a television. People can pick another in the settings:

```html
<XVideoPlayer
    title="How to photograph a home"
    poster="/images/homes/kitchen.webp"
    :src="[
        { src: '/media/lesson-720.mp4', height: 720 },
        { src: '/media/lesson-360.mp4', height: 360 },
    ]"
/>
```

A file can also have a `type`, such as `video/webm`, and a browser that can't play it skips it.

## YouTube and Vimeo

Use the address of the video as `src`. Your poster and button show first, and nothing loads from the other site until someone presses play:

```html
<XVideoPlayer
    v-model:time="time"
    v-model:playing="playing"
    src="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
    title="Big Buck Bunny"
    poster="/media/big-buck-bunny.webp"
    :length="635"
/>
<XVideoChapters v-model:time="time" v-model:playing="playing" variant="chips" :chapters="chapters" />
```

Then their own player takes over, with its own controls, because YouTube doesn't allow anything drawn over its player. So `tracks`, `speeds` and the chapters on the line don't apply. `time`, `playing`, `resume`, `next`, XVideoChapters and XVideoTranscript still work around it.

If your site has a Content Security Policy, allow `https://www.youtube.com`, `https://www.youtube-nocookie.com` and `https://player.vimeo.com` for frames and scripts.

## Only the picture

For the top of a page or a card. There are no controls and no sound, it goes round, and it waits while it is out of view:

```html
<XVideoPlayer background src="/media/house-tour.mp4" title="A walk through the house" poster="/images/homes/front.webp" />
```

People who ask for less motion see the poster. A video that moves for more than five seconds needs a way to stop it, so add a button of your own that changes `v-model:playing`.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `src` | Address of a file, YouTube or Vimeo, or a list of `{ src, height, label, type }` | |
| `title` | Names the video for screen readers | |
| `poster` | Picture shown until it plays | |
| `length` | Seconds, shown on the poster | |
| `v-model:time` | Seconds from the start | `0` |
| `v-model:playing` | It is playing | `false` |
| `tracks` | Captions, as `{ src, lang, label, default }` | |
| `chapters` | `{ start, title, image }` for each | |
| `resume` | Where someone stopped, in seconds | |
| `next` | `{ title, image }` of what follows | |
| `next-delay` | Seconds before the next one starts | `5` |
| `background` | Only the picture | `false` |
| `autoplay` | Starts by itself. Browsers allow it only with `muted` | `false` |
| `muted` | Starts without sound | `false` |
| `loop` | Goes round | `false` |
| `preload` | What loads before play: `none`, `metadata` or `auto` | `none` |
| `speeds` | Speeds to pick from | `[0.75, 1, 1.25, 1.5, 2]` |
| `remember-speed` | Keeps the speed for the next video, on this device | `true` |
| `step` | Seconds that back, forward and the arrow keys move | `10` |
| `hide-after` | Milliseconds before the controls leave | `2500` |
| `ratio` | Shape of the player | `16 / 9` |
| `crossorigin` | For captions from another site | |
| `labels` | The words on it, such as `{ resume: 'Continue' }` | |
| `@end` | It has played to the end | |
| `@next` | The next one should start | |

XVideoChapters takes `chapters`, `variant`, which is `list` or `chips`, and `label`. XVideoTranscript takes `src` or `lines`, and `label`.

`play()`, `pause()` and `seek(seconds)` are there on a template ref. Set the defaults for the whole app with `videoPlayer` in your [project settings](/docs/settings).

## Keyboard

| Key | What it does |
| --- | --- |
| Space or K | Play and pause |
| Left and right | Back and forward |
| Up and down | Volume |
| F | Full screen |
| M | Sound on and off |
| C | Captions on and off |

They work while the player has the focus, which it gets with the first press.

## Accessibility

Every button has a name. The line is a slider that reads out the time and the chapter. The controls come back as soon as something in the player gets the focus. Add captions to every video with speech, and `title` always.
