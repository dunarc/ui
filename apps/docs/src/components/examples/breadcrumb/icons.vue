<script setup lang="ts">
import { Home } from '@dunarc/icons';
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb :items="[{ title: 'Home', href: '/', icon: Home, iconOnly: true }, { title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
</template>
