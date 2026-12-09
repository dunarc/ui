# XImageMarkup

Draw on a picture before it is sent: circle a number, point an arrow, box an area or write a note. Done gives back the picture with the marks drawn in.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XImageMarkup, type XMark } from '@/components/x/image-markup';

const open = ref(false);
const marks = ref<XMark[]>([]);
const picture = ref('/dashboard.png');

function done(file: File, drawn: XMark[]) {
    marks.value = drawn;
    picture.value = drawn.length ? URL.createObjectURL(file) : '/dashboard.png';
}
</script>

<template>
    <div class="flex flex-col items-start gap-4">
        <img :src="picture" alt="The December dashboard" class="w-full rounded-lg border border-border" />
        <XButton severity="secondary" @click="open = true">Mark up</XButton>
        <XImageMarkup v-model:open="open" image="/dashboard.png" :marks="marks" @done="done" />
    </div>
</template>
```

It takes a File the person picked, or the address of a picture. `@done` gives a new File with the same name and the marks drawn in at the picture's full size, so small text stays readable. It also gives the marks themselves: pass them back as `marks`, with the original picture, and the marks can still be moved or undone the next time it opens.

People pick a pen, an arrow, a box, a circle or text, and one of five colours. Lines get thicker on bigger pictures, so they look the same on screen. Undo and redo also work with Ctrl+Z and Ctrl+Shift+Z, or ⌘Z and ⌘⇧Z on a Mac. On phones the window fills the screen and fingers draw without scrolling the page.

## Size

On larger screens the window is `lg` by default, up to 56rem wide. `md` is narrower, `xl` grows to 72rem with a taller picture, and `full` fills the screen with a small margin. On phones it always fills the screen.

```html
<XImageMarkup v-model:open="open" size="xl" image="/dashboard.png" />
```

For a width of your own, add a class such as `sm:max-w-[90rem]`. To change the size of every markup window, including the one the chat prompt opens, set `imageMarkup: { size: 'xl' }` in your [project settings](/docs/settings).

## In a chat

XChatPrompt opens a picture waiting to be sent when it is clicked. The marked picture replaces it, and says “Marked up” under its name. Clicking it again brings back the marks. Turn it off with `:markup="false"`.

```html
<XChatPrompt :status="status" @submit="send" />
```

## Only looking

With `readonly`, it shows the picture large without the tools, such as for a picture in a message that was already sent. XChatMessage does this when a picture in a message is clicked.

```html
<XImageMarkup v-model:open="open" readonly image="/dashboard.png" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model:open` | Whether the window is open | `false` |
| `image` | A File, or the address of a picture | |
| `name` | Shown under the title and given to the saved file | The File's name |
| `marks` | Marks to start from, from an earlier `@done` | `[]` |
| `title` | | `Mark up the picture` |
| `readonly` | Only shows the picture | `false` |
| `size` | `md`, `lg`, `xl` or `full` | `lg` |
| `colors` | `{ value, label }` for each colour | Red, yellow, blue, white and black |
| `@done` | Receives the new File and the marks | |

A picture from another site can only be saved with its marks if that site allows it, with an `Access-Control-Allow-Origin` header. Pictures from your own site and files people pick always work.

## Accessibility

Every tool, colour and button has a name and works with the keyboard, and the chosen tool and colour say they are pressed. Drawing itself needs a mouse, a finger or a pen, as in every markup tool, so nothing depends on it: a picture can always be sent as it is. Escape drops a note being written, and closes the window otherwise.
