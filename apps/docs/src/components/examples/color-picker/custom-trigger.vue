<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XColorPicker } from '@/components/x/color-picker';

const brand = ref('#0f766e');
</script>

<template>
    <XColorPicker v-model="brand" label="Brand color">
        <template #trigger>
            <XButton severity="secondary">
                <span class="size-4 rounded-full" :style="{ background: brand }" />
                Change color
            </XButton>
        </template>
    </XColorPicker>
</template>
