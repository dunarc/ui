<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb
        :items="[
            { title: 'Home', href: '/' },
            { title: 'Customers', href: '/customers' },
            { title: 'Acme Ltd', href: '/customers/42' },
            { title: 'Invoices', href: '/customers/42/invoices' },
            { title: 'INV-1034' },
        ]"
    />
</template>
