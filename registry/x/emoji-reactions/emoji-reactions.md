# XEmojiReactions

Emoji people add to a message, a comment or a post, with a count for each. Their own have a stronger border, and a second press takes one back.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XEmojiReactions, type XEmojiReaction } from '@/components/x/emoji-reactions';

const reactions = ref<XEmojiReaction[]>([
    { emoji: '🚀', name: 'Rocket', count: 3, people: ['Ada', 'Zainab', 'Tunde'] },
    { emoji: '🔥', name: 'Fire', count: 2, mine: true, people: ['Grace'] },
]);
</script>

<template>
    <XEmojiReactions v-model="reactions" @react="(emoji, on) => save(emoji, on)" />
</template>
```

The counts change at once. Save the change in `@react`, which gives you the emoji and whether it was added or taken back.

`count` is everyone who picked it, with the person who is looking. `people` are names to show on hover, or while a finger holds the reaction. Leave out the name of the person who is looking, because they are shown as You.

## A longer list

The picker holds six emoji, or your own in `emojis`. The plus beside them opens every emoji, in [Emoji picker](/components/emoji-picker). To offer only some, pass a list in `more`, or `false` for no plus:

```ts
const more = [
    { emoji: '😀', name: 'Smile' },
    { emoji: '😍', name: 'Love it' },
    { emoji: '🤔', name: 'Thinking' },
    { emoji: '😢', name: 'Sad' },
    { emoji: '👏', name: 'Clap' },
    { emoji: '🙏', name: 'Thank you' },
    { emoji: '💪', name: 'Strong' },
    { emoji: '🔥', name: 'Fire' },
    { emoji: '💯', name: 'Hundred' },
    { emoji: '✅', name: 'Done' },
    { emoji: '🏆', name: 'Trophy' },
    { emoji: '🎁', name: 'Gift' },
];
```

```html
<XEmojiReactions v-model="reactions" :more="more" />
```

## One button

Without the picker, each emoji in `emojis` is a button of its own, such as a heart to like a post:

```html
<XEmojiReactions v-model="likes" :picker="false" :emojis="[{ emoji: '❤️', name: 'Like' }]" size="lg" />
```

## Many reactions

From `max` on, the least used ones fold away behind a button:

```html
<XEmojiReactions v-model="reactions" :max="4" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The reactions: `{ emoji, name, count, mine, people }` | `[]` |
| `emojis` | The emoji in the picker: `{ emoji, name }` | Six common ones |
| `more` | The plus, which opens every emoji. A list offers only those, and `false` takes the plus away | `true` |
| `picker` | Off, each emoji in `emojis` is a button | `true` |
| `single` | One reaction each. A new one takes the place of the last | `false` |
| `max` | How many show before the rest fold away | `8` |
| `readonly` | Shows the reactions to people who can't add any | `false` |
| `size` | `sm`, `md` or `lg` | `md` |
| `labels` | The words on it, such as `{ add: 'React' }` | |
| `@react` | An emoji was added or taken back: `(emoji, on)` | |

Set the defaults for the whole app with `emojiReactions` in your [project settings](/docs/settings).

The emoji are text, so they look the way each device draws them: Apple's on a Mac, Microsoft's on Windows and Google's on Android.

## Accessibility

Each reaction is a button that says its name, its count and whether it is yours. In the picker, the arrow keys move between the emoji, Enter picks one and Escape closes it.

## Motion

A new reaction pops and a few copies float up. With `motion: 'none'`, or when the visitor asks for reduced motion, it only appears.
