<script setup lang="ts">
import { CreditCard, Search } from '@dunarc/icons';
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const search = ref('');
const card = ref('4242 4242 4242 4242');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XInput v-model="search" label="Search" placeholder="Search customers">
            <template #leading><Search :stroke-width="1.5" /></template>
        </XInput>
        <XInput v-model="card" label="Card number" inputmode="numeric" autocomplete="cc-number">
            <template #trailing><CreditCard :stroke-width="1.5" /></template>
        </XInput>
    </div>
</template>
