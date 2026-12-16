<script setup lang="ts">
import { Download } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XCheckbox } from '@/components/x/checkbox';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

const total = 248;
const page = ['Ada Okafor', 'Tunde Bello', 'Chioma Eze', 'Femi Adewale'];
const picked = ref<string[]>(['Ada Okafor', 'Chioma Eze']);
const everyone = ref(false);
const count = computed(() => (everyone.value ? total : picked.value.length));

function toggle(name: string) {
    picked.value = picked.value.includes(name) ? picked.value.filter((item) => item !== name) : [...picked.value, name];
}

function clear() {
    picked.value = [];
    everyone.value = false;
}
</script>

<template>
    <div class="w-full max-w-md">
        <ul class="divide-y divide-border rounded-card border border-border">
            <li v-for="name in page" :key="name" class="px-4 py-3">
                <XCheckbox :model-value="everyone || picked.includes(name)" :label="name" :disabled="everyone" @update:model-value="toggle(name)" />
            </li>
        </ul>
        <p class="mt-2 text-xs text-muted-foreground">Showing 4 of {{ total }} customers</p>

        <XSelectionBar :count="count" :total="total" label="Selected customers" position="sticky" class="mt-16" @clear="clear" @select-all="everyone = true">
            <XSelectionBarAction :icon="Download">Export</XSelectionBarAction>
        </XSelectionBar>
    </div>
</template>
