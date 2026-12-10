<script setup lang="ts">
import { Users } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <XEmptyState :icon="Users" title="No customers yet" description="Add your first customer to start sending invoices.">
        <template #action><XButton>Add customer</XButton></template>
    </XEmptyState>
</template>
