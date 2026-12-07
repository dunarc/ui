<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const brand = ref('#0f766e');
const overlay = ref('#2563eb80');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XColorPicker v-model="brand" label="Brand color" />
        <XColorPicker v-model="overlay" label="Photo overlay" alpha clearable />
    </div>
</template>
