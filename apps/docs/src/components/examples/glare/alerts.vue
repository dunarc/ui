<script setup lang="ts">
import { XAlert } from '@/components/x/alert';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3">
        <XGlare color="var(--info-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="info" title="New invoice template">Your next invoices use the new layout.</XAlert>
        </XGlare>
        <XGlare color="var(--destructive-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="danger" title="Payment failed">The card ending in 4242 was declined.</XAlert>
        </XGlare>
        <XGlare color="var(--success-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="success" title="Payout sent">$1,250.00 is on its way to your bank.</XAlert>
        </XGlare>
    </div>
</template>
