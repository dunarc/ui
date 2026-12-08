<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const bass = ref(70);
const middle = ref(45);
const treble = ref(60);
</script>

<template>
    <div class="flex gap-10">
        <XSlider
            v-model="bass"
            orientation="vertical"
            :show-value="false"
            aria-label="Bass"
        />
        <XSlider
            v-model="middle"
            orientation="vertical"
            :show-value="false"
            aria-label="Middle"
        />
        <XSlider
            v-model="treble"
            orientation="vertical"
            :show-value="false"
            aria-label="Treble"
        />
    </div>
</template>
