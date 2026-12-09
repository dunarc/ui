<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XPassword } from '@/components/x/password';

const password = ref('');
</script>

<template>
    <form class="flex w-full max-w-sm flex-col gap-5" @submit.prevent>
        <XPassword
            v-model="password"
            label="New password"
            :rules="{ min: 12, mixedCase: true, numbers: true }"
            requirements="popover"
        />
        <XButton type="submit">Create account</XButton>
    </form>
</template>
