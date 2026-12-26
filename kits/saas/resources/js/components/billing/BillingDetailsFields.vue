<script setup lang="ts">
import { XCountrySelect } from '@/components/x/country-select';
import type { XForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import type { BillingDetailsFields } from './details';

/*
 * The name and address on invoices. The country and address also set the tax.
 */
defineProps<{ form: XForm<BillingDetailsFields> }>();
</script>

<template>
    <div class="grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
            <XInput
                v-model="form.name"
                label="Company or your name"
                autocomplete="organization"
                :error="form.errors.name"
                required
            />
        </div>
        <XInput
            v-model="form.email"
            label="Email for receipts"
            type="email"
            autocomplete="email"
            :error="form.errors.email"
            required
        />
        <XCountrySelect
            v-model="form.country"
            label="Country"
            :error="form.errors.country"
            required
        />
        <div class="sm:col-span-2">
            <XInput
                v-model="form.address"
                label="Address"
                autocomplete="street-address"
                :error="form.errors.address"
                required
            />
        </div>
        <XInput
            v-model="form.city"
            label="City"
            autocomplete="address-level2"
            :error="form.errors.city"
            required
        />
        <XInput
            v-model="form.tax_id"
            label="Tax ID"
            hint="Optional"
            placeholder="For example, 12345678-0001"
            :error="form.errors.tax_id"
        />
    </div>
</template>
