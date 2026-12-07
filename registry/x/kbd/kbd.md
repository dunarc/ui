# XKbd, XKbdGroup

A keyboard key, or keys pressed together.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
</script>

<template>
    <p>Press <XKbdGroup><XKbd>⌘</XKbd><XKbd>K</XKbd></XKbdGroup> to search.</p>
    <XKbdGroup><XKbd>Ctrl</XKbd> + <XKbd>B</XKbd></XKbdGroup>
    <XButton>Send <XKbd>⏎</XKbd></XButton>
</template>
```

It works in XButton, and in the `trailing` slot of XTooltip. XInput's `trailing` slot has room for one key. It only shows the key: to make a shortcut work, use `useShortcut` from `command`.
