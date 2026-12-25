<script setup lang="ts">
import { ref } from 'vue';
import { XTextarea } from '@/components/x/textarea';

const description = ref('New logo, colours and type for the spring launch.');
</script>

<template>
    <div class="w-full max-w-lg">
        <XTextarea v-model="description" label="Description" :rows="5" maxlength="2000" toolbar counter />
    </div>
</template>
