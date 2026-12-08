<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const overlay = ref('#2563eb80');
</script>

<template>
    <div class="w-64">
        <XColorPicker v-model="overlay" label="Photo overlay" alpha clearable />
    </div>
</template>
