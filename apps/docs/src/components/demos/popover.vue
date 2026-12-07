<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XPopover } from '@/components/x/popover';

const name = ref('Acme Ltd');
</script>

<template>
    <XPopover label="Rename">
        <template #trigger><XButton severity="secondary">Rename</XButton></template>
        <template #default="{ close }">
            <form class="flex flex-col gap-4" @submit.prevent="close">
                <XInput v-model="name" label="Name" />
                <XButton type="submit" size="sm">Save</XButton>
            </form>
        </template>
    </XPopover>
</template>
