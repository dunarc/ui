<script setup lang="ts">
import { XSlider } from '@/components/x/slider';
</script>

<template>
    <div class="w-full max-w-sm">
        <XSlider
            disabled
            label="Storage"
            :model-value="40"
            hint="Upgrade to change this"
        />
    </div>
</template>
