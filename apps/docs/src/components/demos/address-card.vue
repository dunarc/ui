<script setup lang="ts">
import { XAddressCard } from '@/components/x/address-card';
import { XButton } from '@/components/x/button';

const address = { line1: '12 Marina Road', city: 'Lagos', state: 'Lagos', postal_code: '101001', country: 'NG' };
</script>

<template>
    <XAddressCard class="w-full max-w-md" title="Billing address" :address="address">
        <template #actions><XButton size="sm" severity="secondary">Edit</XButton></template>
    </XAddressCard>
</template>
