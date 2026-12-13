# XImageZoom

A picture that zooms in where the pointer is, so people can look closer without opening it.

```vue
<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
</script>

<template>
    <XImageZoom :src="product.photo" :alt="product.name" class="aspect-square rounded-card" />
</template>
```

Give it a size with `class`. The picture fills it, like `object-cover`. XAssetGallery, XMediaPicker and XChatAttachments use it when you pass their `zoom` prop.

## Zoom on click

With `trigger="click"`, a click zooms in and the next click zooms out. Use it where a hover would get in the way, such as a large product photo:

```html
<XImageZoom :src="photo" alt="Jollof rice with grilled fish and skewers" trigger="click" :zoom="2.5" class="aspect-video w-full max-w-lg rounded-card" />
```

## Cursor

The pointer becomes a magnifier by default, and a zoom-out magnifier while a click zoom is on. Choose `crosshair` for close work such as checking details, `none` to hide the pointer while the picture is zoomed, or `default` to keep the normal arrow. Hover each picture to compare them. Here `cursors` is `['zoom', 'crosshair', 'none', 'default']`:

```html
<div class="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
    <figure v-for="cursor in cursors" :key="cursor" class="flex flex-col gap-2">
        <XImageZoom :src="photo" alt="" :cursor="cursor" :zoom="3" class="aspect-square rounded-card" />
        <figcaption class="text-center font-mono text-xs text-muted-foreground">{{ cursor }}</figcaption>
    </figure>
</div>
```

## Your own picture

Put an `img`, a `picture` or anything else inside, for example to keep lazy loading or `srcset`:

```html
<XImageZoom class="aspect-square w-full max-w-xs rounded-lg">
    <img :src="photo" alt="The Lekki bridge at night" loading="lazy" class="size-full object-cover" />
</XImageZoom>
```

## A wider area

In a card where a link covers the whole tile, the picture never gets the pointer. Name the element that should start the zoom with `area`, and the zoom finds it with `closest()`. Here each product tile zooms its picture a little:

```html
<ul class="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
    <li v-for="product in products" :key="product.id" class="relative flex flex-col gap-2">
        <XImageZoom :src="product.photo" alt="" area="li" :zoom="1.3" class="aspect-4/3 rounded-card" />
        <div class="flex justify-between text-sm">
            <a :href="product.url" class="font-medium after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{{ product.name }}</a>
            <span class="text-muted-foreground">{{ product.price }}</span>
        </div>
    </li>
</ul>
```

The link's `after:absolute after:inset-0` stretches it over the whole tile, so the tile opens the product and the zoom still plays.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `src` | The picture, when there is no slot | |
| `alt` | Describes the picture. Leave it empty when the text around it already does | `''` |
| `zoom` | How far it zooms. `2` is twice the size | `2` |
| `trigger` | `hover`, or `click` to zoom until the next click | `hover` |
| `cursor` | `zoom`, `crosshair`, `none` or `default` | `zoom` |
| `area` | A wider element that starts the zoom, found with `closest()` | The zoom itself |
| `disabled` | Keeps the picture still | `false` |
| `class` | Classes for the frame, such as its size and corners | |

## Accessibility

Zooming only helps people with a mouse or trackpad. Touch screens do not zoom on hover, so anything important in the picture must also be visible without zooming, or in a viewer such as the one XAssetGallery opens.

## Motion

The zoom follows the pointer with the spring of the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the picture stays still.
