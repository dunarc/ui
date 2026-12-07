<script setup lang="ts">
import { ref } from 'vue';
import { XCountrySelect } from '@/components/x/country-select';

const country = ref('NG');
</script>

<template>
    <div class="w-full max-w-xs"><XCountrySelect v-model="country" label="Country" /></div>
</template>
