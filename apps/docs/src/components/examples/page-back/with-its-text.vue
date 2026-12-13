<script setup lang="ts">
import { XPageBack } from '@/components/x/page-back';
</script>

<template>
    <div class="flex flex-col items-start gap-6">
        <XPageBack href="/customers" text="Customers" label="Customers, back to the list" />
        <XPageBack href="/customers" text="All customers" label="All customers, back to the list" variant="link" />
    </div>
</template>
