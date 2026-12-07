<script setup lang="ts">
import { XCard } from '@/components/x/card';
import { XMoney } from '@/components/x/money';
import { XSimpleTable } from '@/components/x/simple-table';

const columns = [
    { key: 'name', label: 'Item' },
    { key: 'quantity', label: 'Quantity', align: 'end' as const },
    { key: 'total', label: 'Total', align: 'end' as const },
];

const lines = [
    { id: 1, name: 'Website design', quantity: 1, total: 240000 },
    { id: 2, name: 'Hosting, per year', quantity: 1, total: 18000 },
    { id: 3, name: 'Support hours', quantity: 4, total: 32000 },
];
</script>

<template>
    <XCard flush class="w-full max-w-lg" title="Invoice lines" title-as="h3">
        <XSimpleTable label="Invoice lines" :columns="columns" :rows="lines">
            <template #cell-total="{ row }"><XMoney :value="row.total" /></template>
            <template #footer>
                <tr>
                    <td colspan="2">Total</td>
                    <td class="text-right"><XMoney :value="290000" /></td>
                </tr>
            </template>
        </XSimpleTable>
    </XCard>
</template>
