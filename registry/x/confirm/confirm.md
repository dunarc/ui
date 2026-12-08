# XConfirmHost, XConfirmDialog, useXConfirm

Asks before something important or permanent, and waits for the answer.

Put `<XConfirmHost />` once in your layout, then ask from anywhere:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfirm } from '@/components/x/confirm';

const confirm = useXConfirm();

async function remove() {
    const confirmed = await confirm.require({
        title: 'Delete this invoice?',
        description: 'This cannot be undone.',
        confirmLabel: 'Delete invoice',
    });

    if (confirmed) {
        router.delete(`/invoices/${invoice.id}`);
    }
}
</script>

<template>
    <XButton severity="danger" @click="remove">Delete invoice</XButton>
</template>
```

## Icon

Add an icon above the title. Its color follows `severity`.

```ts
confirm.require({
    icon: Trash2,
    title: 'Delete this customer?',
    description: 'Their invoices stay.',
    confirmLabel: 'Delete customer',
});
```

## Reason, name and checkbox

For bigger decisions you can ask for a reason, have people type a name, or offer a checkbox. The reason and the checkbox are passed to `onConfirm`. Typing a name slows people down, so save `confirmPhrase` for actions that delete a lot of data.

```ts
confirm.require({
    title: 'Close this account?',
    confirmLabel: 'Close account',
    reasonRequired: true,
    confirmPhrase: 'Acme',
    checkboxLabel: 'Email the customer',
    checkboxDefault: true,
    onConfirm: ({ reason, checkbox }) => closeAccount(reason, checkbox),
});
```

## Async actions

Return a promise from `onConfirm` and the button shows a spinner until it resolves. If the promise rejects, the dialog stays open so people can try again.

```ts
confirm.require({
    title: 'Refund $125.00?',
    confirmLabel: 'Refund',
    severity: 'primary',
    onConfirm: refundInvoice,
});
```

Inertia visits don't return a promise, so wrap the visit in one:

```ts
onConfirm: () => new Promise<void>((resolve) => router.delete(`/invoices/${invoice.id}`, { preserveScroll: true, onFinish: () => resolve() })),
```

## Position

The dialog opens in the center by default, but any edge or corner works. On phones, the left and right positions take the full width.

```ts
confirm.require({ title: 'Leave without saving?', confirmLabel: 'Leave', position });
```

## Custom content

To show more than text, use the `XConfirmDialog` component directly. It accepts the same options as props.

```html
<XButton severity="secondary" @click="open = true">Change plan</XButton>
<XConfirmDialog
    v-model:open="open"
    severity="primary"
    title="Move to the Team plan?"
    confirm-label="Change plan"
    @confirm="open = false"
>
    <dl class="grid grid-cols-2 gap-y-2 rounded-lg bg-muted p-4 text-sm">
        <dt>Today</dt>
        <dd class="text-end">$12.00</dd>
        <dt>Each month</dt>
        <dd class="text-end">$48.00</dd>
    </dl>
</XConfirmDialog>
```

## Confirm, popup or toast?

For a small action like removing a row, a full dialog is a lot. useXConfirmPopup asks the same question right next to the button. And if "OK" is the only possible answer, there is nothing to confirm, so show a message with useXToast:

```ts
toast.success('Invoice sent');
```

## Options

| Option | Purpose | Default |
| --- | --- | --- |
| `title` | The question | Required |
| `description` | What will happen | |
| `icon` | An icon above the title | |
| `confirmLabel`, `cancelLabel` | Name the action: "Delete invoice", not "OK" | `Confirm`, `Cancel` |
| `severity` | `danger` or `primary` | `danger` |
| `position` | `center`, an edge such as `top`, or a corner such as `top-right` | `center` |
| `defaultFocus` | The button that has the focus at first: `cancel` or `confirm`. A field comes before both | `cancel` |
| `persistent` | Only the two buttons close it, not `Esc` or a click outside | `false` |
| `confirmPhrase` | Must be typed first | |
| `reasonRequired`, `reasonLabel`, `reasonPlaceholder` | Asks why | |
| `checkboxLabel`, `checkboxDefault` | One extra choice | |
| `onConfirm` | Runs while the button shows a spinner | |

`require` returns a promise: `true` when confirmed, and `false` when cancelled.

## XConfirmDialog

The options above are its props, without `onConfirm`. It also has:

| Prop | Purpose |
| --- | --- |
| `v-model:open` | Opens and closes it |
| `loading` | Shows the spinner and keeps it open |
| `@confirm` | Receives the `reason` and the `checkbox`. Close it yourself |
| `default` slot | Your own content, above the buttons |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves through the fields and buttons |
| `Enter`, `Space` | Press the button |
| `Esc` | Cancels, and goes back to where you were |
