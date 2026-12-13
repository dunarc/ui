# XMediaPicker

Shows images chosen from your own media library, such as the photos of a property listing, a product or a shop's logo. You open the library and keep the list; the picker shows it, lets people choose the main photo and remove the rest.

```vue
<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
</script>

<template>
    <XMediaPicker label="Photos" :items="photos" variant="featured" @pick="libraryOpen = true" @primary="setMain" @remove="removePhoto" />
</template>
```

Each item is `{ id, name, url, isPrimary? }`. With `v-model:items` the picker keeps the list itself. With `:items` alone, it sends `@pick` when the add tile is pressed, `@primary` with the id of the new main photo, and `@remove` with the id to take away, and you update the list. The buttons on each photo show on hover or keyboard focus, and always on touch screens.

Give it `library` from the Media library and the add tile opens its chooser, where people pick from every upload or add new files. See [With the media library](#with-the-media-library).

## Gallery

The default look: equal tiles that fill the width, with an add tile that says how many more photos fit:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { library } from './library';

const photos = ref<XMediaItem[]>(library.slice(0, 4));

/** Stands in for your media library: adds the next photo that is not chosen yet. */
function pick(): void {
    const next = library.find((photo) => !photos.value.some((chosen) => chosen.id === photo.id));

    if (next) {
        photos.value = [...photos.value, next];
    }
}

function setMain(id: XMediaItem['id']): void {
    photos.value = photos.value.map((photo) => ({ ...photo, isPrimary: photo.id === id }));
}

function remove(id: XMediaItem['id']): void {
    photos.value = photos.value.filter((photo) => photo.id !== id);
}
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Photos of the house" :items="photos" @pick="pick" @primary="setMain" @remove="remove" />
    </div>
</template>
```

## Featured

`variant="featured"` shows the main photo large, with the rest beside it, as on a listing page. The star on a photo makes it the main one; with no `isPrimary`, the first photo is the main one:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { library } from './library';

const photos = ref<XMediaItem[]>(library.slice(0, 5).map((photo, index) => ({ ...photo, isPrimary: index === 0 })));

/** Stands in for your media library: adds the next photo that is not chosen yet. */
function pick(): void {
    const next = library.find((photo) => !photos.value.some((chosen) => chosen.id === photo.id));

    if (next) {
        photos.value = [...photos.value, next];
    }
}

function setMain(id: XMediaItem['id']): void {
    photos.value = photos.value.map((photo) => ({ ...photo, isPrimary: photo.id === id }));
}

function remove(id: XMediaItem['id']): void {
    photos.value = photos.value.filter((photo) => photo.id !== id);
}
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Listing photos" variant="featured" :items="photos" hint="The main photo is the one people see first." @pick="pick" @primary="setMain" @remove="remove" />
    </div>
</template>
```

## Logo

`variant="logo"` holds one image, shown whole with `object-contain` so a logo is not cut off. Change opens the media library to pick another, and Remove empties it:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { logoFiles, sampleFiles, useBrowserLibrary } from './library';

const { library } = useBrowserLibrary([...logoFiles, ...sampleFiles]);
const logo = ref<XMediaItem[]>([{ id: 'kola-logo', name: 'Kola logo', url: '/images/kola-logo.svg' }]);
</script>

<template>
    <XMediaPicker v-model:items="logo" :library="library" label="Shop logo" variant="logo" pick-label="Choose a logo" />
</template>
```

For a logo the chooser picks one image, which takes the place of the current one.

## With the media library

`library` takes the functions from `defineMediaLibrary()`. The add tile, or Change for a logo, then opens XMediaChooser with the room left, and the photos already chosen show faded. People can pick from what is there or upload new files in the same dialog. What they pick is added to `v-model:items`, and `@add` sends the full files too:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const photos = ref<XMediaItem[]>([]);
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker v-model:items="photos" :library="library" label="Photos" variant="featured" :max="5" :max-size="20" pick-label="Choose from the library" />
    </div>
</template>
```

In the examples, `useBrowserLibrary()` keeps the files in the page. In your app, `library` calls your server, as the [Media library](/components/media-library#without-inertia) guide shows. The chooser loads the first time it opens, so a picker without `library` never loads it.

## With your own picker

Without `library`, the add tile sends `@pick` and you open whatever you like, such as a dialog of your own. Add what people choose to `items`, and remove with `@remove`:

```html
<XMediaPicker label="Photos" :items="photos" @pick="openMyLibrary" @remove="(id) => (photos = photos.filter((photo) => photo.id !== id))" />
```

## Limit

`max` sets how many photos fit, 8 by default. When the list is full the add tile goes away, so people remove a photo before choosing another:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { library } from './library';

const photos = ref<XMediaItem[]>(library.slice(0, 3));
</script>

<template>
    <div class="w-full max-w-md">
        <XMediaPicker label="Room photos" :items="photos" :max="3" hint="Three photos at most. Remove one to choose another." @remove="(id) => (photos = photos.filter((photo) => photo.id !== id))" />
    </div>
</template>
```

## Hint and error

`hint`, `error` and `required` work as on XInput. An `error`, such as the server's message, replaces the hint and gives the empty tile a red border:

```vue
<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Listing photos" variant="featured" :items="[]" required error="Add at least one photo of the house." />
    </div>
</template>
```

## Zoom

Pictures stay still unless you pass `zoom`. Then they zoom in a little where the pointer is, with XImageZoom. `:zoom="1.5"` zooms further:

```vue
<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
import { library } from './library';
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Photos" :items="library.slice(0, 4)" zoom />
    </div>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | `{ id, name, url, isPrimary? }[]`. Use `v-model:items` to let the picker keep it | `[]` |
| `library` | Functions from `defineMediaLibrary()`. The add tile opens the media library chooser | |
| `accept` | What the chooser lists and accepts | `image/*` |
| `max-size` | Largest upload in the chooser, in megabytes | |
| `variant` | `gallery`, `featured` (large main photo) or `logo` | `gallery` |
| `max` | The most photos | `8` |
| `pick-label` | Text on the add tile or button | `Choose images` |
| `zoom` | Pictures zoom in a little on hover. A number sets how far | `false` |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |
| `@pick` | The add tile was pressed: open your library. Not sent with `library` | |
| `@add` | The files chosen in the chooser, with `library` | |
| `@primary` | Receives the id of the new main photo | |
| `@remove` | Receives the id of the photo to remove | |
| `@clear` | For `logo`: the logo was removed. `v-model:items` empties by itself | |

To upload files straight from the computer, use XFilePicker.

## Accessibility

The photos are a labelled group. Each photo's buttons say which photo they act on, such as "Use Kitchen as the main image" and "Remove Kitchen", and the main photo's star is pressed. Give every item a `name` that describes the photo, because it is also the picture's text for screen readers.

## Motion

The zoom follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.
