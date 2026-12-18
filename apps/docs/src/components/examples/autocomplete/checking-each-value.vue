<script setup lang="ts">
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const emails = ref(['segun@halcyon.studio', 'halima@']);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
</script>

<template>
    <XAutocomplete v-model="emails" multiple label="Invite people" placeholder="Email addresses" :check="isEmail" />
</template>
