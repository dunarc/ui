<script setup lang="ts">
import { ref } from 'vue';
import { XLink } from '@/components/x/link';
import { XPassword } from '@/components/x/password';

const password = ref('');
</script>

<template>
    <!-- Keeps the docs on this page when the link is clicked. -->
    <div class="w-full max-w-sm" @click="(event) => (event.target as HTMLElement).closest('a') && event.preventDefault()">
        <XPassword v-model="password">
            <template #label-aside>
                <XLink href="/forgot-password" underline class="text-sm">Forgot password?</XLink>
            </template>
        </XPassword>
    </div>
</template>
