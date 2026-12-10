# @dunarc/icons

Free icons for Vue, in two styles: line and duotone. They are drawn on a 24 pixel grid with a 1.5 stroke and round ends, and every DunarcUI component uses them.

Browse them all at [ui.dunarc.com/icons](https://ui.dunarc.com/icons).

## Install

```bash
npm install @dunarc/icons
```

## Use

Each icon is a Vue component. Import the ones you need, and only those end up in your build.

```vue
<script setup lang="ts">
import { Bell, Wallet } from '@dunarc/icons';
</script>

<template>
    <Bell />
    <Wallet :size="32" duotone />
</template>
```

Icons take the text colour around them, so `class="text-primary"` or `color="#c99a2e"` both work. They can also be sized with a class such as `class="size-5"`.

## Props

| Prop | What it does | Default |
| --- | --- | --- |
| `size` | Width and height, in pixels or any CSS length | `24` |
| `strokeWidth` | Width of the lines | `1.5` |
| `color` | Colour of the lines | `currentColor` |
| `duotone` | Adds a soft fill behind the main shape | `false` |
| `toneColor` | Colour of that fill | The line colour |
| `toneOpacity` | Opacity of that fill | `0.2`, or `0.35` with `toneColor` |

The duotone fill reads the CSS variable `--icon-tone-opacity` when it is set, so a dark theme can make it a little stronger:

```css
:root.dark {
    --icon-tone-opacity: 0.25;
}
```

## Names

Every icon is exported twice, as `Bell` and as `BellIcon`, so you can pick the name that doesn't clash with your own components.

An icon is hidden from screen readers unless you give it a label. With `aria-label`, it is announced as an image:

```vue
<Bell aria-label="Notifications" />
```

## SVG files

Each icon is also a plain SVG file, for use outside Vue:

```js
import bell from '@dunarc/icons/svg/bell.svg';
import bellDuotone from '@dunarc/icons/svg/bell-duotone.svg';
```

`@dunarc/icons/meta.json` lists every icon with its group, file name, search words and drawing.

## Licence

MIT, by Dunarc Global Limited.
