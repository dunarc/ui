<script setup lang="ts">
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-4">
        <XAlert tone="warning" title="Your trial ends on Friday">
            Add a card to keep your data.
            <template #actions><XButton size="sm">Add card</XButton></template>
        </XAlert>
        <XAlert tone="success" title="Your account is verified" dismissible>You can now send invoices.</XAlert>
        <XAlert tone="danger" title="The last payment failed">Check the card and try again.</XAlert>
    </div>
</template>
