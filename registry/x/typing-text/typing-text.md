# XTypingText

Text that types itself out letter by letter, with a blinking cursor, for a headline or an example of what an assistant can do.

```vue
<script setup lang="ts">
import { XTypingText } from '@/components/x/typing-text';
</script>

<template>
    <h1 class="text-3xl font-semibold">
        <XTypingText text="Send invoices in seconds." />
    </h1>
</template>
```

## Several lines

Pass a list and the lines take turns: each one is typed, stays for `pause` milliseconds, then the next one starts. Add `loop` to start again after the last.

```html
<XTypingText :text="['Send invoices.', 'Get paid on time.', 'Know where the money is.']" loop />
```

## Speed

`speed` is milliseconds per letter, a little uneven so it feels typed by a person. `delay` waits before the first letter.

```html
<XTypingText text="Thinking it through…" :speed="80" :delay="400" />
```

## Start when in view

With `inView`, it waits until it scrolls into view. Listen for `done` to show what comes next:

```html
<XTypingText text="Ready when you are." in-view @done="showButton = true" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | One line, or a list of lines that take turns | Required |
| `speed` | Milliseconds per letter | `45` |
| `delay` | Milliseconds before the first letter | `0` |
| `pause` | Milliseconds a finished line stays before the next | `1600` |
| `loop` | Starts again after the last line | `false` |
| `cursor` | A blinking bar after the text | `true` |
| `inView` | Starts when it scrolls into view | `false` |
| `as` | The element | `span` |
| `class` | Classes for the text | |

## Events

| Event | When |
| --- | --- |
| `done` | The last line is typed. Not sent with `loop` |

## Accessibility

Screen readers hear every line once, in full, not letter by letter.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, the first line is there at once and the cursor stops blinking.
