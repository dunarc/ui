<script setup lang="ts">
import { ref } from 'vue';
import { XCheckbox } from '@/components/x/checkbox';

const agreed = ref(true);
const updates = ref(false);
</script>

<template>
    <div class="flex flex-col gap-5">
        <XCheckbox v-model="agreed" label="I agree to the terms" required />
        <XCheckbox v-model="updates" label="Send me updates" hint="One email a month" />
        <XCheckbox model-value="indeterminate" label="Some are selected" />
        <XCheckbox disabled label="Not available" />
    </div>
</template>
