<script setup lang="ts">
import { computed, ref } from 'vue';
import { XInput } from '@/components/x/input';

const address = ref('northwind-labs');
const taken = ['halcyon-studio', 'settings'];
const status = computed(() => (taken.includes(address.value) ? { label: 'Taken', tone: 'danger' as const } : { label: 'Available' }));
</script>

<template>
    <XInput v-model="address" label="Team address" prefix="halcyon.app/" :status="status" />
</template>
