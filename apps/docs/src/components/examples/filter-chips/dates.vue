<script setup lang="ts">
import { ref } from 'vue';
import { XFilterChips, type XFilter, type XFilterValues } from '@/components/x/filter-chips';

const filters: XFilter[] = [{ key: 'paid', label: 'Paid', type: 'date', presets: ['this-week', 'this-month', 'last-month', 'this-year', 'custom'] }];
const values = ref<XFilterValues>({});
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3">
        <XFilterChips v-model="values" :filters="filters" />
        <pre class="rounded-lg bg-muted p-3 text-xs">{{ values }}</pre>
    </div>
</template>
