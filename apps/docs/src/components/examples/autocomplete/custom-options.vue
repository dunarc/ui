<script setup lang="ts">
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';
import { XAvatar } from '@/components/x/avatar';
import { useXToast } from '@/components/x/toast';

const customer = ref('');
const customers = ref([
    { value: 1, label: 'Northwind', description: 'accounts@northwind.example' },
    { value: 2, label: 'Nordic Homes', description: 'hello@nordichomes.example' },
    { value: 3, label: 'Noor Malik', description: 'noor@example.com' },
    { value: 4, label: 'Acme Ltd', description: 'billing@acme.example' },
    { value: 5, label: 'Blue Harbour', description: 'finance@blueharbour.example' },
]);

function addCustomer(name: string): void {
    customers.value.push({ value: customers.value.length + 1, label: name, description: 'New customer' });
    useXToast().success(`${name} added`);
}
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete v-model="customer" label="Customer" :options="customers" creatable @create="addCustomer">
            <template #option="{ option }">
                <XAvatar decorative size="sm" :name="option.label" />
                <span class="min-w-0">
                    <span class="block truncate font-medium">{{ option.label }}</span>
                    <span class="block truncate text-xs text-muted-foreground">{{ option.description }}</span>
                </span>
            </template>
        </XAutocomplete>
    </div>
</template>
