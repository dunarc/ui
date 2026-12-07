<script setup lang="ts">
import { XPageBack } from '@/components/x/page-back';
import { XHeading } from '@/components/x/typography';
</script>

<template>
    <div class="flex items-center gap-4">
        <XPageBack href="#" label="Back to customers" />
        <XHeading size="h2" as="p">Acme Ltd</XHeading>
    </div>
</template>
