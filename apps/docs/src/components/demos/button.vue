<script setup lang="ts">
import { Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { useFakeForm } from '../examples/button/fake-form';

const { form, save } = useFakeForm();
</script>

<template>
    <div class="flex max-w-md flex-wrap items-center justify-center gap-3">
        <XButton :loading="form.processing" :success="form.recentlySuccessful" @click="save">Save changes</XButton>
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
