# XEmojiPicker

Every emoji by kind, as on a phone, with a search, skin tones and the ones used last. Put a button in the `trigger` slot, and the picker opens from it.

```vue
<script setup lang="ts">
import { Smile } from '@dunarc/icons';
import { ref, useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { insertEmoji, XEmojiPicker } from '@/components/x/emoji-picker';

const message = ref('');
const field = useTemplateRef<HTMLTextAreaElement>('field');
</script>

<template>
    <textarea ref="field" v-model="message" aria-label="Message" />
    <XEmojiPicker :close-on-pick="false" @pick="({ emoji }) => insertEmoji(field!, emoji)">
        <template #trigger>
            <XButton scheme="ghost" icon aria-label="Add an emoji"><Smile /></XButton>
        </template>
    </XEmojiPicker>
</template>
```

`@pick` gives you `{ emoji, name }`. `insertEmoji` puts the emoji where the cursor is in a text field, and `v-model` on the field keeps up. If the field already has words in it, set the cursor to the end with `setSelectionRange` when the page opens, because Chrome starts it at the front. With `:close-on-pick="false"` the picker stays open, so people can add a few.

On a phone it lies at the bottom of the screen, where the keyboard would be.

## An icon for something

Keep one emoji for a project, a folder or a team:

```html
<XEmojiPicker @pick="icon = $event.emoji">
    <template #trigger>
        <XButton scheme="outline">Change</XButton>
    </template>
</XEmojiPicker>
```

## Your own emoji

Add groups of your own in `custom`, such as your logo or team faces. Each has a picture in `src`, and a code in `emoji` for you to save:

```ts
const custom = [
    {
        title: 'Dunarc',
        emojis: [
            { emoji: ':dunarc:', name: 'Dunarc', src: '/favicon.svg' },
            { emoji: ':ada:', name: 'Ada', words: 'team', src: '/images/people/woman-1.webp' },
            { emoji: ':grace:', name: 'Grace', words: 'team', src: '/images/people/woman-3.webp' },
        ],
    },
];
```

```html
<XEmojiPicker :custom="custom" @pick="picked = $event">
    <template #trigger>
        <XButton scheme="outline">Pick an emoji</XButton>
    </template>
</XEmojiPicker>
```

Set `custom` in your [project settings](/docs/settings) to have them in every picker. To offer only your own list, use `groups` in place of `custom`.

## A small one

Switch off the parts you don't need, for a tight spot:

```html
<XEmojiPicker :groups="[{ title: 'How was it?', emojis: moods }]" :search="false" :preview="false" :columns="5" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model:open` | It is open, when there is a `trigger` | `false` |
| `custom` | Groups of your own before the others: `{ title, emojis }` | `[]` |
| `groups` | Your own groups in place of every emoji | |
| `search` | The search field | `true` |
| `kinds` | The row of kinds | `true` |
| `tones` | The button for skin tones | `true` |
| `preview` | The name of the emoji under the pointer | `true` |
| `recent` | How many recently used ones to remember, or `0` for none | `16` |
| `columns` | How many are in a row | `8` |
| `close-on-pick` | Closes once an emoji is picked | `true` |
| `side`, `align` | Where it opens, as on XPopover | `bottom`, `start` |
| `labels` | The words on it, such as `{ search: 'Find an emoji' }` | |
| `@pick` | An emoji was picked: `{ emoji, name, src }` | |

Set the defaults for the whole app with `emojiPicker` in your [project settings](/docs/settings).

## Slots

| Slot | Purpose |
| --- | --- |
| `trigger` | The button that opens it. Without one, the picker is part of the page |

## The emoji

The emoji are text, so they look the way each device draws them: Apple's on a Mac, Microsoft's on Windows and Google's on Android. There is no package to install. The names and search words come from Unicode in English, and load the first time a picker opens.

New emoji come out every year, and older devices can't draw them. The picker leaves those out, and leaves out flags on Windows, which has none. The recently used ones and the skin tone are kept in the browser.

## Accessibility

Each emoji is a button with its name. Tab goes from the search to the skin tone, the kinds and the emoji.

## Keyboard

| Key | What it does |
| --- | --- |
| Arrow keys | Move between the emoji, or along the kinds |
| `Enter` | Picks the emoji. In the search, it picks the first one found |
| Any letter | Goes back to the search |
| `Escape` | Closes the picker |
