<script setup lang="ts">
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-6">
        <XSeparator label="Today" align="start" />
        <XSeparator label="or" />
        <XSeparator label="End of list" align="end" />
    </div>
</template>
