<script setup lang="ts">
import { XSpacer } from '@/components/x/spacer';
</script>

<template>
    <div class="w-full max-w-sm text-center text-sm">
        <div class="rounded-lg border border-border bg-card p-5">Above</div>
        <XSpacer height="50px" mobile-portrait="20px" />
        <div class="rounded-lg border border-border bg-card p-5">50px lower, or 20px on a phone</div>
    </div>
</template>
