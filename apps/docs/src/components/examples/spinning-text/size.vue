<script setup lang="ts">
import { XSpinningText } from '@/components/x/spinning-text';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-10">
        <XSpinningText text="NEW • NEW • NEW •" :radius="3" class="text-xs font-semibold text-primary-ink" />
        <XSpinningText text="open every day • open every day •" :radius="5" class="text-base" />
        <XSpinningText text="free delivery in Lagos • free delivery in Lagos •" :radius="7" :duration="20" class="text-lg font-medium" />
    </div>
</template>
