# XToaster, useXToast

A short message about something that just happened. Several stack like cards, and open into a list on hover. Built on Sonner. Put `<XToaster />` once in the layout, then:

```ts
import { useXToast } from '@/components/x/toast';

const toast = useXToast();

toast.success('Invoice sent');
toast.error('Could not save', { description: 'Check your connection and try again.' });
toast.info('Customer archived', { action: { label: 'Undo', onClick: restore } });

const id = toast.progress('Uploading contract.pdf');
toast.setProgress(id, 40);
toast.complete(id, 'Contract uploaded');
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `position` | `top` or `bottom`, then `left`, `center` or `right`, such as `top-right` | `bottom-center` |
| `expand` | Always a list, without hovering | `false` |
| `visible-toasts` | Most at once. A new one replaces the oldest | `3` |
| `duration` | Milliseconds. Errors, and toasts with a button, stay twice as long | `4000` |
| `close-button` | A close button on every toast. Ones without a timer always have it | `false` |

| Method | Purpose |
| --- | --- |
| `success`, `error`, `info`, `warning` | `(title, options?)`. Returns an id |
| `wait`, `progress` | Stays until `complete(id, title)`, `fail(id, title)` or `dismiss(id)` |
| `flash(payload)` | Shows `{ type, message, title? }` from the backend |
| `update(id, changes)`, `dismiss(id)`, `clear()` | Change one, close one, close all |

| Option | Purpose |
| --- | --- |
| `description` | A second line |
| `action` | `{ label, onClick }`. One button, such as Undo |
| `countdown` | Shows the seconds left beside the button, such as `8s` for Undo |
| `duration` | Milliseconds, for this toast. `0` keeps it until it is closed |
| `position` | For this toast |

## Undo

For something that can be taken back, such as a deleted project, offer Undo in the toast and add `countdown`, so people can see how long they have. A toast with a button stays twice as long as one without.

```ts
toast.success('Brand refresh was deleted', {
    action: { label: 'Undo', onClick: () => router.post(`/projects/${project.key}/restore`) },
    countdown: true,
});
```

## Stacking

New toasts stack on top of older ones. Hover over the stack to see them all, which also pauses their timers. To close one, swipe or drag it away. If you'd rather always show the full list, use `expand`:

```html
<XToaster expand :visible-toasts="5" />
```

On phones, toasts always appear at the top so they don't cover the buttons at the bottom of the screen.

## Form errors

A toast disappears after a few seconds, which makes it a poor place for a form error. Show those under the field:

```html
<XInput v-model="form.email" label="Email" :error="form.errors.email" />
```

## Laravel with Inertia

In a controller: `Inertia::flash('toast', ['type' => 'success', 'message' => 'Invoice sent.']);`. Once, in `app.ts`:

```ts
import { router } from '@inertiajs/vue3';
import { useXToast } from '@/components/x/toast';

router.on('flash', (event) => useXToast().flash(event.detail.flash.toast));

// Every visit that cannot reach the server. Returning false stops Inertia from also throwing an error.
router.on('networkError', () => {
    useXToast().error('Could not connect', { description: 'Check your connection and try again.' });

    return false;
});
```

Starter kits have their own version in `lib/flashToast.ts` or `useFlashToast.ts`. Put this code there instead, and replace the kit's `<Toaster />` in the layout with `<XToaster />`, so messages do not show twice.
