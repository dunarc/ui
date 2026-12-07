<script setup lang="ts">
import { computed, ref } from 'vue';
import { XValueStepper } from '@/components/x/value-stepper';

const months = ['September', 'October', 'November', 'December'];
const index = ref(3);
const label = computed(() => `${months[index.value]} 2026`);
</script>

<template>
    <div class="w-full max-w-xs">
        <XValueStepper
            :value="label"
            previous-label="Previous month"
            next-label="Next month"
            :previous-disabled="index === 0"
            :next-disabled="index === 3"
            @previous="index--"
            @next="index++"
        />
    </div>
</template>
