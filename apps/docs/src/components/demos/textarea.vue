<script setup lang="ts">
import { ref } from 'vue';
import { XTextarea } from '@/components/x/textarea';

const notes = ref('');
</script>

<template>
    <div class="w-full max-w-sm">
        <XTextarea v-model="notes" label="Notes" placeholder="This box grows as you type." :rows="3" autosize />
    </div>
</template>
