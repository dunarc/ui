<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const search = ref('');
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete
            v-model="search"
            aria-label="Search"
            placeholder="Search"
            open-on-focus
            :options="[
                { value: 'unpaid', label: 'Unpaid invoices', group: 'Recent' },
                { value: 'acme', label: 'Acme Ltd', group: 'Recent' },
                { value: 'reports', label: 'Reports', description: 'Page', group: 'Pages' },
                { value: 'settings', label: 'Settings', description: 'Page', group: 'Pages' },
            ]"
        >
            <template #leading><Search :stroke-width="1.5" /></template>
        </XAutocomplete>
    </div>
</template>
