# XConfirmPopupHost, useXConfirmPopup

Asks for confirmation right next to the button that was clicked, without covering the page.

Put `<XConfirmPopupHost />` once in your layout, then ask from anywhere:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfirmPopup } from '@/components/x/confirm-popup';

const popup = useXConfirmPopup();

async function remove(event: MouseEvent) {
    const confirmed = await popup.require({ target: event, title: 'Remove this item?', confirmLabel: 'Remove' });

    if (confirmed) {
        router.delete(`/items/${item.id}`);
    }
}
</script>

<template>
    <XButton severity="danger" scheme="outline" @click="remove">Remove</XButton>
</template>
```

Pass the click event as `target` so the popup knows which button to open next to. Clicking anywhere outside it counts as a cancel.

## Icon and description

```ts
popup.require({
    target: event,
    icon: Send,
    title: 'Send to 128 customers?',
    description: 'They get the email within a few minutes.',
    confirmLabel: 'Send now',
    severity: 'primary',
});
```

## Side

The popup opens below the button by default. If there isn't enough room, it flips to the opposite side.

```ts
popup.require({ target: event, title: 'Remove this item?', side });
```

## Async actions

Return a promise from `onConfirm` and the button shows a spinner until it resolves. If the promise rejects, the popup stays open so people can try again.

```ts
popup.require({
    target: event,
    title: 'Archive this order?',
    confirmLabel: 'Archive',
    severity: 'primary',
    onConfirm: archiveOrder,
});
```

## Popup or dialog?

Use the popup for small, everyday actions such as removing a row. If the action can't be undone, or you need a reason or a typed name, use the full dialog from useXConfirm.

Menus need the dialog too. The menu item disappears as soon as it's clicked, which leaves the popup with nothing to open next to:

```html
<XDropdownMenuItem danger @select="confirm.require({ title: 'Delete this invoice?', onConfirm: deleteInvoice })">
    Delete
</XDropdownMenuItem>
```

## Options

| Option | Purpose | Default |
| --- | --- | --- |
| `target` | The click event, or an element to open beside | Required |
| `title` | The question | Required |
| `description` | What will happen | |
| `icon` | An icon beside the text | |
| `confirmLabel`, `cancelLabel` | Name the action: "Remove", not "OK" | `Confirm`, `Cancel` |
| `severity` | `danger` or `primary` | `danger` |
| `side` | `top`, `right`, `bottom` or `left` | `bottom` |
| `align` | `start`, `center` or `end` | `center` |
| `defaultFocus` | The button that has the focus at first: `cancel` or `confirm` | `cancel` |
| `onConfirm` | Runs while the button shows a spinner | |

`require` returns a promise: `true` when confirmed, and `false` when cancelled.

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves between the two buttons |
| `Enter`, `Space` | Press the button |
| `Esc` | Cancels, and goes back to the button that opened it |
