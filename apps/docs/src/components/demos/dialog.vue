<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';

const open = ref(false);
const email = ref('');
</script>

<template>
    <XDialog v-model:open="open" title="Invite a teammate" description="They will get an email with a link.">
        <template #trigger><XButton>Invite a teammate</XButton></template>
        <XInput v-model="email" label="Email" type="email" placeholder="ada@example.com" />
        <template #footer>
            <XButton severity="neutral" scheme="outline" @click="open = false">Cancel</XButton>
            <XButton @click="open = false">Send invite</XButton>
        </template>
    </XDialog>
</template>
