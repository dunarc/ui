<script setup lang="ts">
import { countryName, XFlag } from '@/components/x/countries';

const codes = ['NG', 'GH', 'KE', 'ZA', 'GB', 'US', 'FR', 'JP'];
</script>

<template>
    <ul class="grid grid-cols-2 gap-x-10 gap-y-4 text-sm">
        <li v-for="code in codes" :key="code" class="flex items-center gap-2.5"><XFlag :code="code" />{{ countryName(code) }}</li>
    </ul>
</template>
