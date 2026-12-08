<script setup lang="ts">
import { ref } from 'vue';
import { XButtonGroup } from '@/components/x/button-group';
import { XInput } from '@/components/x/input';
import { XSelect } from '@/components/x/select';

const unit = ref('kg');
const weight = ref('2.5');
const units = [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }];
</script>

<template>
    <XButtonGroup class="max-w-60">
        <XInput v-model="weight" aria-label="Weight" inputmode="decimal" />
        <XSelect v-model="unit" aria-label="Unit" :options="units" />
    </XButtonGroup>
</template>
