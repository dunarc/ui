<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XDrawer } from '@/components/x/drawer';

const late = ref(false);
</script>

<template>
    <XDrawer :floating="false" title="Filters" description="Choose which invoices to show.">
        <template #trigger><XButton severity="secondary">Open edge to edge</XButton></template>
        <XCheckbox v-model="late" label="Only late invoices" />
        <template #footer>
            <XButton severity="secondary" @click="late = false">Clear</XButton>
        </template>
    </XDrawer>
</template>
