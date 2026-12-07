# vTooltip, XTooltip

A few words that explain a button or link. It opens at once on hover or keyboard focus, with an arrow that points to what it explains.

There are two ways to write it, and both look and work the same:

- `v-tooltip` goes straight on a button, link or any other element. Use it for plain text, which is nearly always.
- `XTooltip` wraps the button. Use it to show something after the text, such as a keyboard shortcut.

```vue
<script setup lang="ts">
import { Copy } from '@lucide/vue';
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

## Text that changes

Use a variable, and the tooltip follows it. An empty text or `null` means no tooltip.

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

There is no delay. Give an object to add one, such as for a row of buttons that people move across often. Keyboard focus never waits.

```html
<XButton v-tooltip="{ text: 'Opened after half a second', delay: 500 }" severity="secondary">
    Wait for it
</XButton>
```

## Longer text

Text wraps after 16rem. Use `class` for another width. If it needs more than two short sentences, use XPopover.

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

A disabled button does not notice the pointer, so put the tooltip on a `span` around it. `tabindex="0"` lets keyboard users reach it too.

```html
<span v-tooltip="'Add a customer first'" tabindex="0" class="inline-flex rounded-lg outline-ring">
    <XButton disabled>Send invoice</XButton>
</span>
```

## Without the import

To use `v-tooltip` on every page without importing it, add it once in `app.ts` or `main.ts`:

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

## Good to know

- An icon button still needs its `aria-label`. The tooltip is extra help, not its name.
- Phones cannot hover, so never put anything there that people must read.
- The pointer can move onto the bubble without closing it, for people who zoom in.
- A tooltip holds no links or buttons. For those use XPopover, and for a preview of a link use XHoverCard.
- For help with a form field, use the `hint` of XField, which is always visible.
