<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XHeading } from '@/components/x/typography';
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
        <div class="flex flex-wrap items-center justify-between gap-3">
            <XHeading size="h2" as="p">Acme Ltd</XHeading>
            <div class="flex gap-2">
                <XButton severity="secondary">Edit</XButton>
                <XButton>New invoice</XButton>
            </div>
        </div>
    </div>
</template>
