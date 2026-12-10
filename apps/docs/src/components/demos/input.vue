<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const email = ref('ada@example.com');
const password = ref('correct-horse');
const search = ref('');
const website = ref('acme');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XInput v-model="search" aria-label="Search" placeholder="Search customers">
            <template #leading><Search :stroke-width="1.5" /></template>
        </XInput>
        <XInput v-model="email" label="Email" type="email" hint="We send receipts here" autocomplete="off" />
        <XInput v-model="password" label="Password" type="password" autocomplete="off" />
        <XInput v-model="website" label="Website" error="Enter a full address, such as acme.com." />
    </div>
</template>
