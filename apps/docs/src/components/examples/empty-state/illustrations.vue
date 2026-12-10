<script setup lang="ts">
import { CreditCard, FileText, Package, Upload } from '@dunarc/icons';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="grid w-full sm:grid-cols-2">
        <XEmptyState variant="compact" illustration="cloud" :icon="Upload" title="No uploads yet" />
        <XEmptyState variant="compact" illustration="box" :icon="Package" title="No orders yet" />
        <XEmptyState variant="compact" illustration="documents" :icon="FileText" title="No documents yet" />
        <XEmptyState variant="compact" illustration="credit-card" :icon="CreditCard" title="No cards yet" />
    </div>
</template>
