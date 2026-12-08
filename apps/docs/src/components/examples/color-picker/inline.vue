<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const brand = ref('#0f766e');
</script>

<template>
    <XColorPicker v-model="brand" inline label="Brand color" />
</template>
