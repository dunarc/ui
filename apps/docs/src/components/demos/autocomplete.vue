<script setup lang="ts">
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const city = ref('');
const cities = [
    { value: 'lagos', label: 'Lagos', description: 'Nigeria' },
    { value: 'lahore', label: 'Lahore', description: 'Pakistan' },
    { value: 'las-palmas', label: 'Las Palmas', description: 'Spain' },
    { value: 'las-vegas', label: 'Las Vegas', description: 'United States' },
    { value: 'lausanne', label: 'Lausanne', description: 'Switzerland' },
    { value: 'lisbon', label: 'Lisbon', description: 'Portugal' },
    { value: 'london', label: 'London', description: 'United Kingdom' },
    { value: 'accra', label: 'Accra', description: 'Ghana' },
    { value: 'nairobi', label: 'Nairobi', description: 'Kenya' },
];
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete v-model="city" label="City" placeholder="Start typing" :options="cities" />
    </div>
</template>
