<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XPageBack } from '@/components/x/page-back';
</script>

<template>
    <div class="flex items-center gap-3">
        <XPageBack href="/customers" label="Back to customers" class="sm:hidden" />
        <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" class="max-sm:hidden" />
    </div>
</template>
