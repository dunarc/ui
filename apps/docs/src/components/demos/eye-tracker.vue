<script setup lang="ts">
import { ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XEyeTracker, type XEyeMood } from '@/components/x/eye-tracker';
import { XInput } from '@/components/x/input';
import { XPassword } from '@/components/x/password';

const email = ref('');
const password = ref('');
const mood = ref<XEyeMood>();

/** Six letters are enough for this example. */
function signIn() {
    mood.value = password.value.length < 6 ? 'sad' : 'happy';
}

watch([email, password], () => (mood.value = undefined));
</script>

<template>
    <div class="w-full max-w-sm">
        <div class="-mb-4 flex items-end justify-center">
            <XEyeTracker :mood="mood" shape="circle" color="#6b2a6e" eye-color="#fff" class="w-1/5" />
            <XEyeTracker :mood="mood" shape="arch" class="w-2/7" />
            <XEyeTracker :mood="mood" shape="flower" color="#f2b53a" eye-color="#0d0d0d" class="w-1/4" />
            <XEyeTracker :mood="mood" color="#2f6fd6" eye-color="#fff" class="w-1/5" />
        </div>
        <form class="relative flex flex-col gap-5 rounded-card border border-border bg-card p-6" @submit.prevent="signIn">
            <p class="text-xl font-semibold">{{ mood === 'happy' ? 'Welcome back' : 'Sign in' }}</p>
            <XInput v-model="email" type="email" label="Email" placeholder="ada@example.com" autocomplete="off" />
            <XPassword v-model="password" :error="mood === 'sad' ? 'That password is not right.' : undefined" />
            <XButton type="submit">Sign in</XButton>
        </form>
    </div>
</template>
