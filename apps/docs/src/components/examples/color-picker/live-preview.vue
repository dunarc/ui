<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const accent = ref('#7c3aed');
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-6">
        <XColorPicker
            v-model="accent"
            inline
            aria-label="Accent color"
            :swatches="[]"
        />
        <div class="w-44 overflow-hidden rounded-card border">
            <div class="h-24" :style="{ background: accent }" />
            <p class="p-3 text-sm">Your booking page</p>
        </div>
    </div>
</template>
