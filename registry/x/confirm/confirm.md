# XConfirmHost, useXConfirm

Asks before something important or permanent. Put `<XConfirmHost />` once in the layout, then:

```ts
import { useXConfirm } from '@/components/x/confirm';

const confirm = useXConfirm();

async function remove() {
    const confirmed = await confirm.require({ title: 'Delete this invoice?', description: 'This cannot be undone.', confirmLabel: 'Delete invoice' });

    if (confirmed) {
        router.delete(`/invoices/${invoice.id}`);
    }
}
```

| Option | Purpose |
| --- | --- |
| `title`, `description` | The question, and what will happen |
| `confirmLabel`, `cancelLabel` | Name the action: "Delete invoice", not "OK" |
| `severity` | `danger` (default) or `primary` |
| `confirmPhrase` | Must be typed first. Keep it for losing a lot of data |
| `reasonRequired`, `reasonLabel`, `reasonPlaceholder` | Asks why |
| `checkboxLabel`, `checkboxDefault` | One extra choice, such as "Email the customer" |
| `onConfirm({ reason, checkbox })` | Runs while the button shows a spinner. Return a promise. If it throws, the dialog stays open |

Inertia visits do not return a promise, so wrap one to show the spinner until it is done:

```ts
onConfirm: () => new Promise<void>((resolve) => router.delete(`/invoices/${invoice.id}`, { preserveScroll: true, onFinish: () => resolve() })),
```

To place the dialog yourself use `<XConfirmDialog v-model:open @confirm>` with the same options as props.
