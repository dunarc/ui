# vTooltip, XTooltip

A few words that explain a button or link. It opens at once on hover or keyboard focus, with an arrow that points to what it explains.

There are two ways to write it, and both look and work the same:

- `v-tooltip` goes straight on a button, link or any other element. Use it for plain text, which is nearly always.
- `XTooltip` wraps the button. Use it to show something after the text, such as a keyboard shortcut.

```vue
<script setup lang="ts">
import { Copy } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';
</script>

<template>
    <XButton v-tooltip="'Copy link'" icon aria-label="Copy link">
        <Copy class="size-4" :stroke-width="1.5" />
    </XButton>
</template>
```

Import `vTooltip` and write `v-tooltip`. The text is JavaScript, so it needs its own quotes: `"'Copy link'"`. Nothing has to be added to your layout.

## Side

It opens on top. Add `.right`, `.bottom` or `.left` for another side. When there is no room there, it opens on the opposite side.

```html
<XButton v-tooltip.left="'On the left'" severity="secondary">Left</XButton>
<XButton v-tooltip.top="'On top'" severity="secondary">Top</XButton>
<XButton v-tooltip.bottom="'Below'" severity="secondary">Bottom</XButton>
<XButton v-tooltip.right="'On the right'" severity="secondary">Right</XButton>
```

## Keyboard shortcut

`XTooltip` has a `trailing` slot for XKbd. It only shows the key: to make a shortcut work, use `useShortcut` from `command`.

```html
<XTooltip text="Save changes">
    <template #trailing><XKbd>S</XKbd></template>
    <XButton severity="secondary">Save</XButton>
</XTooltip>
```

## Dynamic text

The text can come from a variable, and the tooltip updates with it. Pass an empty string or `null` to hide the tooltip.

```html
<XButton
    v-tooltip="saved ? 'Remove from favourites' : 'Add to favourites'"
    severity="secondary"
    :aria-pressed="saved"
    @click="saved = !saved"
>
    Favourite
</XButton>
```

## Delay

Tooltips open right away. In a busy toolbar that can get distracting, so you can pass an object with a `delay` in milliseconds. It only applies to hover, not to keyboard focus.

```html
<XButton v-tooltip="{ text: 'Opened after half a second', delay: 500 }" severity="secondary">
    Wait for it
</XButton>
```

## Long text

Text wraps at 16rem, and you can change that with `class`. If you need a paragraph, a link or a button in there, use XPopover instead. To preview what a link leads to, use XHoverCard.

```html
<XButton
    v-tooltip="{
        text: 'Emails every customer with an invoice more than 30 days late.',
        class: 'max-w-52',
    }"
    severity="secondary"
>
    Send reminders
</XButton>
```

## Disabled button

Browsers ignore hover on disabled buttons. Wrap the button in a `span` and put the tooltip there. The `tabindex="0"` lets keyboard users reach it too.

```html
<span v-tooltip="'Add a customer first'" tabindex="0" class="inline-flex rounded-lg outline-ring">
    <XButton disabled>Send invoice</XButton>
</span>
```

## Global registration

If you use tooltips on most pages, register the directive once in `app.ts` or `main.ts` and skip the import:

```ts
import { vTooltip } from '@/components/x/tooltip';

app.directive('tooltip', vTooltip);
```

## v-tooltip options

| Option | Purpose | Default |
| --- | --- | --- |
| `text` | What it says. Always shown as plain text, never as HTML | Required |
| `side` | `top`, `right`, `bottom` or `left`, the same as `.top` and the rest. Use it when the side is a variable | `top` |
| `delay` | Milliseconds before it opens on hover | `0` |
| `disabled` | Turns it off | `false` |
| `class` | Classes for the bubble, such as `max-w-52` | |

Give only the text when that is all you need.

## XTooltip props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | What it says | Required |
| `side` | `top`, `right`, `bottom` or `left` | `top` |
| `delay` | Milliseconds before it opens on hover | `0` |
| `v-model:open` | Opens it yourself. Left out, it opens on hover and focus | |
| `disabled` | Turns it off and leaves the button | `false` |
| `class` | Classes for the bubble | |

## XTooltip slots

| Slot | Purpose |
| --- | --- |
| `default` | One button or link |
| `trailing` | Shown after the text, such as XKbd |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Opens it when the button gets the focus, and closes it when the focus moves on |
| `Esc` | Closes it. A dialog behind it stays open |
| `Enter`, `Space` | Press the button, which also closes it |

## Motion

It nudges in from its side. With `motion: 'none'` it only fades. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).

## Accessibility

A tooltip describes a button, but it doesn't name it. Icon buttons still need an `aria-label`:

```html
<XButton v-tooltip="'Copy link'" icon aria-label="Copy link">
    <Copy class="size-4" :stroke-width="1.5" />
</XButton>
```

Phones have no hover, so don't put anything essential in a tooltip. For help with a form field, use `hint`, which is always visible:

```html
<XInput v-model="slug" label="Shop address" hint="Letters and dashes only" />
```
