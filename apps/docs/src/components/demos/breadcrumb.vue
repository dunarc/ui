<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';

const items = [{ title: 'Home', href: '#' }, { title: 'Customers', href: '#' }, { title: 'Acme Ltd' }];
</script>

<template>
    <XBreadcrumb :items="items" />
</template>
