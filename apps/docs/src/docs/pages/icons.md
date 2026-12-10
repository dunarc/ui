# Icons

DunarcUI draws its icons from `@dunarc/icons`, a free set of line and duotone icons on one 24 pixel grid. The components use them, and so can your own pages. You can [browse every icon](/icons/all), copy its import or download it as an SVG.

## Use an icon in a page

Projects set up with `npx dunarc init` already have the package. In any other Vue project, install it:

```bash
npm install @dunarc/icons
```

Import each icon by name. Your build keeps only the icons you import.

```vue
<script setup lang="ts">
import { Bell, Wallet } from '@dunarc/icons';
</script>

<template>
    <Bell class="size-5" />
    <Wallet :size="32" />
</template>
```

An icon takes the colour of the text around it, so a class such as `text-muted-foreground` colours it too. When a name clashes with something else in a file, such as `File` or `Image`, every icon also has a name that ends in `Icon`:

```ts
import { FileIcon, ImageIcon } from '@dunarc/icons';
```

## Change the stroke, size and colour

Every icon takes the same props.

| Prop | Purpose | Default |
| --- | --- | --- |
| `size` | Width and height, as a number or any CSS length. A class such as `size-5` also works | `24` |
| `stroke-width` | How thick the lines are | `1.5` |
| `color` | The line colour | the text colour |
| `duotone` | Adds a soft fill behind the main shape | `false` |
| `tone-color` | The fill colour, when it should differ from the line | the line colour |
| `tone-opacity` | How strong the fill is, from 0 to 1 | `0.2`, or `0.35` with `tone-color` |

```html
<Bell :stroke-width="2" color="#e5322d" />
<Wallet duotone tone-color="#c99a2e" />
```

## Duotone

With `duotone`, an icon gets a fill in its own colour at 20 percent, behind the main shape. Arrows and other simple marks look the same in both styles. The strength comes from the `--icon-tone-opacity` CSS variable, which DunarcUI's theme sets to 0.2 in light mode and 0.25 in dark mode. Set it in your own CSS to change every duotone icon at once:

```css
:root {
    --icon-tone-opacity: 0.15;
}
```

## Icons inside the components

Components ask for an icon by what it means, such as `close`, `success` or `upload`, and `components/x/lib/icons.ts` says which icon each meaning draws. The `icons` part of [config.ts](/docs/settings) changes them for the whole app.

```ts
import { CircleX, Trash } from '@dunarc/icons';

export const xConfig = defineXConfig({
    icons: {
        style: 'duotone',
        strokeWidth: 1.75,
        error: CircleX,
        delete: Trash,
    },
});
```

`style: 'duotone'` fills the bigger icons, such as the ones in alerts, toasts, empty states and file tiles. Small marks inside buttons and fields stay as lines. If you set `strokeWidth`, pass the same width to the icons on your own pages, so they match.

## Use Lucide or another set

To draw Lucide icons inside every component, add the Lucide map and point `icons.set` at it:

```bash
npx dunarc add icons-lucide
```

```ts
import { lucide } from '@/components/x/icons-lucide';

export const xConfig = defineXConfig({
    icons: { set: lucide, strokeWidth: 2 },
});
```

Any Vue component that draws an SVG works the same way, so a single meaning can use an icon from another set, or one of your own:

```ts
import ShopLogo from '@/components/ShopLogo.vue';

icons: { company: ShopLogo },
```

## SVG files

Every icon is also a plain SVG file in the package, for emails, slides and anything that is not Vue. Duotone versions end in `-duotone`.

```ts
import bellUrl from '@dunarc/icons/svg/bell.svg';
import bellDuotoneUrl from '@dunarc/icons/svg/bell-duotone.svg';
```

The [icon pages](/icons/all) also download each icon as an SVG, with the stroke, size and colour you choose there.
