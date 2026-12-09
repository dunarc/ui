<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XImageMarkup } from '@/components/x/image-markup';

const open = ref(false);
</script>

<template>
    <XButton severity="secondary" @click="open = true">View the picture</XButton>
    <XImageMarkup v-model:open="open" readonly image="/dashboard.png" />
</template>
