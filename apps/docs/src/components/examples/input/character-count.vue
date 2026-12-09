<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const shortName = ref('Northwind');
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="shortName" label="Short name" hint="Shown on invoices." maxlength="20" counter />
    </div>
</template>
