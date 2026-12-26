<script setup lang="ts">
import { ref } from 'vue';
import { XSlideConfirm } from '@/components/x/slide-confirm';

const paying = ref(false);

function pay() {
    paying.value = true;
    setTimeout(() => (paying.value = false), 1500);
}
</script>

<template>
    <XSlideConfirm class="w-full max-w-sm" label="Slide to pay ₦48,500" :labels="{ loading: 'Paying', done: 'Paid' }" :loading="paying" @confirm="pay" />
</template>
