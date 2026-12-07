<script setup lang="ts">
import { reactive, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { XInput } from '@/components/x/input';

const customers = ref([
    { id: 1, name: 'Acme Ltd', email: 'hello@acme.com' },
    { id: 2, name: 'Northwind Traders', email: 'orders@northwind.com' },
    { id: 3, name: 'Lagos Print House', email: 'studio@lagosprint.com' },
    { id: 4, name: 'Blue Harbour', email: 'accounts@blueharbour.com' },
]);

const open = ref(false);
const form = reactive({ id: 0, name: '', email: '' });

function edit(customer: (typeof customers.value)[number]): void {
    Object.assign(form, customer);
    open.value = true;
}

function save(): void {
    customers.value = customers.value.map((customer) => (customer.id === form.id ? { ...form } : customer));
    open.value = false;
}
</script>

<template>
    <div class="p-6">
        <p class="mb-4 text-xl font-semibold">Customers</p>
        <ul class="text-sm">
            <li v-for="customer in customers" :key="customer.id" class="flex items-center gap-3 border-t border-border py-3">
                <span class="min-w-0 flex-1 truncate">
                    {{ customer.name }}<span class="block truncate text-muted-foreground">{{ customer.email }}</span>
                </span>
                <XButton size="sm" severity="secondary" :aria-label="`Edit ${customer.name}`" @click="edit(customer)">Edit</XButton>
            </li>
        </ul>
    </div>

    <XDrawer v-model:open="open" title="Edit customer">
        <form id="customer" class="flex flex-col gap-5" @submit.prevent="save">
            <XInput v-model="form.name" label="Name" />
            <XInput v-model="form.email" label="Email" type="email" />
        </form>
        <template #footer>
            <XButton severity="secondary" @click="open = false">Cancel</XButton>
            <XButton type="submit" form="customer">Save</XButton>
        </template>
    </XDrawer>
</template>
