<script setup lang="ts">
import { Plus } from '@lucide/vue';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';

const saving = ref(false);

function save(): void {
    saving.value = true;
    setTimeout(() => (saving.value = false), 2000);
}
</script>

<template>
    <div class="flex max-w-md flex-wrap items-center justify-center gap-3">
        <XButton :loading="saving" @click="save">Save changes</XButton>
        <XButton severity="secondary">Preview</XButton>
        <XButton severity="danger">Delete</XButton>
        <XButton severity="neutral" scheme="outline">Cancel</XButton>
        <XButton severity="neutral" scheme="ghost">Skip</XButton>
        <XButton scheme="link">Learn more</XButton>
        <XButton shape="pill">
            <template #leading><Plus class="size-4" :stroke-width="1.5" /></template>
            New invoice
        </XButton>
        <XButton icon severity="secondary" aria-label="Add"><Plus class="size-5" :stroke-width="1.5" /></XButton>
        <XButton disabled>Disabled</XButton>
    </div>
</template>
