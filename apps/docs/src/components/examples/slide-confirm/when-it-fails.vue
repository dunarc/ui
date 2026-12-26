<script setup lang="ts">
import { ref } from 'vue';
import { XSlideConfirm } from '@/components/x/slide-confirm';

const paying = ref(false);
const error = ref('');

function pay() {
    // The first try fails, and the second one works.
    const fails = !error.value;

    error.value = '';
    paying.value = true;

    setTimeout(() => {
        error.value = fails ? 'The payment didn\'t go through. Nothing was charged.' : '';
        paying.value = false;
    }, 1200);
}
</script>

<template>
    <div class="w-full max-w-sm">
        <XSlideConfirm label="Slide to pay ₦48,500" :labels="{ loading: 'Paying', done: 'Paid' }" :loading="paying" :error="error" @confirm="pay" />
    </div>
</template>
