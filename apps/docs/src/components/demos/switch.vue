<script setup lang="ts">
import { ref } from 'vue';
import { XSwitch } from '@/components/x/switch';

const emails = ref(true);
const texts = ref(false);
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-6">
        <XSwitch v-model="emails" label="Email notifications" hint="One summary a day" reverse />
        <XSwitch v-model="texts" label="Text messages" hint="Only for late payments" reverse />
    </div>
</template>
