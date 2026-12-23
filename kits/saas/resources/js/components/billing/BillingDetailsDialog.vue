<script setup lang="ts">
import { watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { useXForm } from '@/components/x/form';
import { update } from '@/routes/billing/details';
import type { BillingDetails } from '@/types';
import BillingDetailsFields from './BillingDetailsFields.vue';
import { detailsFields, detailsSchema } from './details';

/*
 * Settings › Billing › Edit: the name and address on invoices. The next invoice uses them.
 */
const props = defineProps<{ details: BillingDetails }>();

const open = defineModel<boolean>('open', { required: true });

const form = useXForm(z.object(detailsSchema), detailsFields(props.details));

watch(open, (isOpen) => {
    if (isOpen) {
        form.defaults(detailsFields(props.details));
        form.reset();
        form.clearErrors();
    }
});

function save(): void {
    form.put(update().url, {
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
}
</script>

<template>
    <XDialog
        v-model:open="open"
        title="Billing details"
        description="These go on your invoices from now on. The address sets the tax."
        :persistent="form.processing"
        size="md"
    >
        <form id="billing-details" novalidate @submit.prevent="save">
            <BillingDetailsFields :form="form" />
        </form>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="outline"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                type="submit"
                form="billing-details"
                :loading="form.processing"
            >
                Save details
            </XButton>
        </template>
    </XDialog>
</template>
