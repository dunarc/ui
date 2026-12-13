<script setup lang="ts">
import { computed, ref } from 'vue';
import { XPagination } from '@/components/x/pagination';

// Three pages of a cursor paginator, as Laravel sends them.
const pages = [
    { prev_cursor: null, next_cursor: 'eyJpZCI6NzV9' },
    { prev_cursor: 'eyJpZCI6NzQsIl9wb2ludHNUb05leHRJdGVtcyI6ZmFsc2V9', next_cursor: 'eyJpZCI6NTB9' },
    { prev_cursor: 'eyJpZCI6NDksIl9wb2ludHNUb05leHRJdGVtcyI6ZmFsc2V9', next_cursor: null },
];
const at = ref(1);
const invoices = computed(() => pages[at.value]!);

// Stands in for Inertia's router, so the example moves without a server.
const router = {
    get: (_url: string, { cursor }: { cursor: string }, _options: object) => {
        at.value = cursor === invoices.value.next_cursor ? at.value + 1 : at.value - 1;
    },
};
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <p class="text-sm text-muted-foreground">Page {{ at + 1 }} of the invoices</p>
        <XPagination :previous="invoices.prev_cursor" :next="invoices.next_cursor" @cursor="(cursor) => router.get('/invoices', { cursor }, { preserveState: true })" />
    </div>
</template>
