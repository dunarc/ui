# XToaster, useXToast

A short message about something that just happened. Put `<XToaster />` once in the layout, then:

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

| Method | Purpose |
| --- | --- |
| `success`, `error`, `info`, `warning` | `(title, { description?, duration?, action? })`. Returns an id |
| `wait`, `progress` | Stays until `complete(id, title)`, `fail(id, title)` or `dismiss(id)` |
| `flash(payload)` | Shows `{ type, message, title? }` from the backend |
| `update`, `dismiss`, `clear` | Change or close |

XToaster takes `position`: `bottom-center`, `bottom-right`, `top-center` or `top-right`. On phones it is always at the top, clear of the buttons at the bottom of a panel. Three show at once. Hovering pauses the timer. For a mistake in a form, use the field's `error`.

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
