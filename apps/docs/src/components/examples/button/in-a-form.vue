<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { useFakeForm } from './fake-form';

const name = ref('Ada Lovelace');
const { form, save } = useFakeForm();
</script>

<template>
    <form class="flex w-full max-w-xs flex-col items-start gap-4" @submit.prevent="save">
        <XInput v-model="name" label="Name" autocomplete="name" />
        <XButton type="submit" :loading="form.processing">Save changes</XButton>
    </form>
</template>
