# XDrawer

A panel that slides in from the side, for filters, details or a form that keeps the page in view.

```vue
<script setup lang="ts">
import { useId, watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';

const open = defineModel<boolean>('open', { default: false });
const props = defineProps<{ /** Without one, the form adds a customer. */ customer: Customer | null }>();

const formId = useId();
const fields = () => ({ name: props.customer?.name ?? '' });
const form = useXForm(z.object({ name: z.string().trim().min(1, 'Enter a name.') }), fields());

watch(open, (isOpen) => {
    if (isOpen) {
        form.defaults(fields()).reset();
        form.clearErrors();
    }
});

function save() {
    form.submit(props.customer ? 'put' : 'post', props.customer ? `/customers/${props.customer.id}` : '/customers', { preserveScroll: true, onSuccess: () => (open.value = false) });
}
</script>

<template>
    <XDrawer v-model:open="open" :title="customer ? 'Edit customer' : 'Add customer'" :persistent="form.processing">
        <form :id="formId" class="flex flex-col gap-5" novalidate @submit.prevent="save">
            <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
        </form>
        <template #footer>
            <XButton severity="secondary" :disabled="form.processing" @click="open = false">Cancel</XButton>
            <XButton type="submit" :form="formId" :loading="form.processing">Save</XButton>
        </template>
    </XDrawer>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description` | `title` is required |
| `side` | `right` or `left` |
| `trigger` slot | One button that opens it, when `v-model:open` is not needed |
| `size` | `sm`, `md` or `lg` |
| `persistent` | Only your buttons can close it |

The footer is outside the form, so the submit button needs `type="submit"` and the form's id in `form`.

For a short question use XDialog. For a panel from the bottom use XBottomSheet.
