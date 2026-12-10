<script setup lang="ts">
import { Building, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XRadioCards } from '@/components/x/radio-cards';

const type = ref('business');

const types = [
    { value: 'personal', label: 'Personal', description: 'Just me', icon: User },
    { value: 'business', label: 'Business', description: 'For a team', icon: Building },
];
</script>

<template>
    <div class="w-full max-w-md"><XRadioCards v-model="type" label="Account type" :options="types" :columns="2" /></div>
</template>
