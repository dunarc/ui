<script setup lang="ts">
import { ref } from 'vue';
import { XSignaturePad } from '@/components/x/signature-pad';

const initials = ref('');
const black = { value: '#0d0d0d', label: 'Black' };
</script>

<template>
    <XSignaturePad v-model="initials" label="Initials" :ratio="1.5" :guide="false" :typing="false" :colors="[black]" :labels="{ here: '' }" class="w-56" />
</template>
