<script setup lang="ts">
import { SearchX } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
import { XLink } from '@/components/x/link';
</script>

<template>
    <XEmptyState :icon="SearchX" title="No invoices found" title-as="h3">
        <template #description>
            Nothing matches "Vendor 12". Try another word, or
            <XLink underline href="#actions-and-links">read how search works</XLink>.
        </template>
        <template #action>
            <XButton severity="secondary">Clear search</XButton>
            <XButton>New invoice</XButton>
        </template>
    </XEmptyState>
</template>
