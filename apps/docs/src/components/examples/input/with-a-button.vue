<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';

const email = ref('');
const joined = ref(false);

function join() {
    joined.value = email.value.includes('@');
}
</script>

<template>
    <div class="w-full max-w-sm">
        <form class="flex items-end gap-2" @submit.prevent="join">
            <XInput v-model="email" label="Newsletter" type="email" placeholder="ada@example.com" autocomplete="email" />
            <XButton type="submit">Join</XButton>
        </form>
        <p role="status" class="text-sm text-muted-foreground"><span v-if="joined" class="mt-3 block">Thanks. The next letter goes to {{ email }}.</span></p>
    </div>
</template>
