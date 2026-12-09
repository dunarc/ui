<script setup lang="ts">
import { Search } from '@lucide/vue';
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const search = ref('blue harbour');
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="search" label="Search" clearable>
            <template #leading><Search :stroke-width="1.5" /></template>
        </XInput>
    </div>
</template>
