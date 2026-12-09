# XAvatarField

Upload, crop or remove a profile photo, a logo or a cover. Every look opens the same crop window, asks before removing, and sends the same events.

```vue
<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';
import { XAvatarField } from '@/components/x/avatar-field';

const props = defineProps<{ user: { name: string; photo_url: string | null } }>();
const form = useForm<{ photo: File | null }>({ photo: null });

function upload(file: File): void {
    form.photo = file;
    form.post('/profile/photo', { preserveScroll: true });
}

function remove(): void {
    form.delete('/profile/photo', { preserveScroll: true });
}
</script>

<template>
    <XAvatarField :name="props.user.name" :src="props.user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" :error="form.errors.photo" @upload="upload" @remove="remove" />
</template>
```

Choosing a picture opens a window to drag and zoom it into place, and `@upload` receives the cropped square as a `File`, at most 1024px wide. It is WebP, or PNG in Safari. A photo can also be dropped onto the field. Pictures that are not JPG, PNG or WebP, or are larger than `max-size` megabytes, are turned away with a message before they are sent.

## Centered

A large photo with a camera button, and the person's name under it, for the top of a profile page. With a photo, the camera button opens a menu to change or remove it.

```html
<XAvatarField variant="centered" :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" @upload="upload" @remove="remove" />
```

## Drop zone

A wide area to drop a photo on, or click, for a sign-up form where the photo is the next step.

```html
<XAvatarField variant="drop-zone" :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" @upload="upload" @remove="remove" />
```

## Logo

A rounded square for a company or a team, with a building in place of initials until a logo is added. The crop window is square too, and the dialogs talk about a logo instead of a photo.

```html
<XAvatarField variant="logo" label="Logo" name="Northwind Traders" :src="user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" @upload="upload" @remove="remove" />
```

For choosing a logo from pictures already uploaded, such as a product's images, use [XMediaPicker](/components/media-picker).

## Cover photo

A wide picture behind the photo, as on a profile page. `cover` is the current cover, and `@cover` receives the new one, cropped three times as wide as it is tall and at most 1536px wide.

```html
<XAvatarField variant="cover" :name="user.name" :src="user.photo_url" :cover="user.cover_url" @upload="upload" @cover="uploadCover" @remove="remove" />
```

## Presets

Pictures to pick from, for people who would rather not use a photo of themselves. Seven simple faces come with it. Picking one sends it to `@upload` as a 512px PNG, so the server stores it like any other photo, and `@preset` also receives it, in case you would rather save a key.

```html
<XAvatarField variant="presets" label="Pick one, or add a photo" :name="user.name" :src="user.photo_url" @upload="upload" @remove="remove" />
```

Give your own with `presets`. Each has a `src`, a `label` for screen readers and an optional `value`. Pictures must come from your own site, so they can be turned into a file.

```ts
import type { XAvatarPreset } from '@/components/x/avatar-field';

const presets: XAvatarPreset[] = [
    { src: '/avatars/fox.png', label: 'Fox', value: 'fox' },
    { src: '/avatars/owl.png', label: 'Owl', value: 'owl' },
];
```

## Upload progress

`progress` draws a ring around the photo that fills as it uploads, and says “Uploading 64%” under it. `saved` shows a green tick for a moment afterwards. Inertia's form already has both, as `form.progress?.percentage` and `form.recentlySuccessful`. An `error`, such as the server's message, puts a red ring around the photo and shows under it.

```html
<XAvatarField :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" :error="form.errors.photo" @upload="upload" @remove="remove" />
```

## Laravel

Validate the file again on the server, and store it on the public disk:

```php
public function update(Request $request): RedirectResponse
{
    $request->validate(['photo' => ['required', 'image', 'mimes:webp,png,jpg', 'max:5120']]);

    $user = $request->user();
    Storage::disk('public')->delete($user->photo_path ?? '');
    $user->update(['photo_path' => $request->file('photo')->store('photos', 'public')]);

    return back();
}
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `name` | The person or company. Its initials show until there is a photo | |
| `src` | The current photo | |
| `variant` | `row`, `centered`, `drop-zone`, `logo`, `cover` or `presets` | `row` |
| `cover` | The current cover, for `cover` | |
| `presets` | `{ src, label, value }` to pick from, for `presets` | Seven faces |
| `max-size` | Largest picture, in megabytes | `5` |
| `loading` | An upload or removal is running | `false` |
| `progress` | 0 to 100 while uploading | |
| `saved` | Shows a tick after saving | `false` |
| `label` | Names the field. `centered` and `cover` show the name instead, and screen readers read the label | `Photo` |
| `hint`, `error`, `required`, `disabled`, `id` | As on XInput | |
| `@upload` | The cropped picture, or a chosen preset, as a `File` | |
| `@remove` | The person confirmed removing it | |
| `@cover` | The cropped cover as a `File` | |
| `@preset` | The preset that was chosen | |

## Accessibility

The field is a group named by its label, and every button says what it does, such as “Change photo” or “Remove photo”. The crop window moves the picture with the arrow keys and zooms with buttons, so it works without a mouse. Removing always asks first. Screen readers hear “Uploading the photo” once when an upload starts and “The photo is saved” when it is done, not every percent. Each preset is a button with its own name that says whether it is chosen.
