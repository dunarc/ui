<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
</script>

<template>
    <XDrawer title="Order 1042">
        <template #trigger><XButton severity="secondary">Open order</XButton></template>
        <p>3 items for Acme Ltd.</p>
        <XDrawer title="Acme Ltd">
            <template #trigger><XButton class="mt-5" severity="secondary">Open customer</XButton></template>
            <p>Customer since 2024.</p>
            <XDrawer title="Invoice 88">
                <template #trigger><XButton class="mt-5" severity="secondary">Open invoice</XButton></template>
                <p>Due on 30 June.</p>
                <XDrawer title="Payment">
                    <template #trigger><XButton class="mt-5" severity="secondary">Open payment</XButton></template>
                    <p>Paid by bank transfer.</p>
                </XDrawer>
            </XDrawer>
        </XDrawer>
    </XDrawer>
</template>
