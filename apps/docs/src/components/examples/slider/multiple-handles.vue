<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const levels = ref([10, 40, 75]);
</script>

<template>
    <div class="w-full max-w-sm">
        <XSlider v-model="levels" label="Bronze, silver and gold" />
    </div>
</template>
