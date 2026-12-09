<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useFakeForm } from './fake-form';

const { form, save } = useFakeForm();
</script>

<template>
    <div class="flex flex-wrap items-end justify-center gap-x-4 gap-y-6">
        <div class="flex flex-col items-center gap-2.5">
            <XButton :loading="form.processing" :success="form.recentlySuccessful" @click="save">Save changes</XButton>
            <span class="text-xs text-muted-foreground">Press it</span>
        </div>
        <div class="flex flex-col items-center gap-2.5">
            <XButton loading tabindex="-1">Save changes</XButton>
            <span class="text-xs text-muted-foreground">Saving</span>
        </div>
        <div class="flex flex-col items-center gap-2.5">
            <XButton success tabindex="-1">Save changes</XButton>
            <span class="text-xs text-muted-foreground">Saved</span>
        </div>
    </div>
</template>
