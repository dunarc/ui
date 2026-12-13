<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <div class="w-72 rounded-lg border border-dashed border-border p-3">
        <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Northbridge Engineering and Construction Ltd' }]" />
    </div>
</template>
