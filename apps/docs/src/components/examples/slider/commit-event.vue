<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const distance = ref(25);
const searched = ref(25);
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-3">
        <XSlider
            v-model="distance"
            label="Distance"
            :format="(value) => `${value} km`"
            @commit="searched = $event"
        />
        <p role="status" class="text-sm text-muted-foreground">
            Shops within {{ searched }} km
        </p>
    </div>
</template>
