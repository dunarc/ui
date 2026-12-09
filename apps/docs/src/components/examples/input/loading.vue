<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { XInput } from '@/components/x/input';

const username = ref('ada');
const checking = ref(false);
const message = ref('Letters, numbers and dashes.');
let timer: ReturnType<typeof setTimeout> | undefined;

// A pretend check with the server, a moment after typing stops.
watch(username, (name) => {
    clearTimeout(timer);
    checking.value = name !== '';
    message.value = name ? 'Checking if it is free' : 'Letters, numbers and dashes.';
    timer = setTimeout(() => {
        checking.value = false;
        message.value = name === 'ada' ? 'ada is taken. Try another.' : `${name} is free.`;
    }, 900);
});

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="username" label="Username" autocomplete="username" :loading="checking" :hint="message" />
    </div>
</template>
