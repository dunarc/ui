<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const title = ref('Website relaunch');
</script>

<template>
    <div class="w-full max-w-md">
        <XInput v-model="title" plain aria-label="Project name" placeholder="Project name" class="text-2xl font-semibold" />
    </div>
</template>
