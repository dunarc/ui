<script setup lang="ts">
import { computed } from 'vue';
import { XStatusBadge } from '@/components/x/status-badge';
import type { AdminPaymentRow } from '@/types/admin';

/* Paid, Failed or Refunded, for a payment in the owner admin. Part of one given back still reads as paid. */
const props = defineProps<{
    payment: Pick<AdminPaymentRow, 'status' | 'refunded'>;
}>();

const statuses = {
    paid: { label: 'Paid', colour: 'success' },
    open: { label: 'Open', colour: 'warning' },
    failed: { label: 'Failed', colour: 'danger' },
    refunded: { label: 'Refunded', colour: 'neutral' },
} as const;

const status = computed(() =>
    props.payment.status === 'paid' && props.payment.refunded
        ? { label: 'Part refunded', colour: 'neutral' as const }
        : statuses[props.payment.status],
);
</script>

<template>
    <XStatusBadge :status size="sm" />
</template>
