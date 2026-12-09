<script setup lang="ts">
import { computed, ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const email = ref('ada@gm');
const providers = ['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com'];
const domains = computed(() => {
    const [name, domain = ''] = email.value.split('@');

    return email.value.includes('@') ? providers.filter((provider) => provider.startsWith(domain)).map((provider) => `${name}@${provider}`) : [];
});
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete
            v-model="email"
            inline
            label="Email"
            type="email"
            :options="domains"
            hint="Press Tab or the right arrow to accept."
        />
    </div>
</template>
