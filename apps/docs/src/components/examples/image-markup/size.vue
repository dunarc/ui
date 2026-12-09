<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XImageMarkup } from '@/components/x/image-markup';

const open = ref(false);
</script>

<template>
    <XButton severity="secondary" @click="open = true">Open it wide</XButton>
    <XImageMarkup v-model:open="open" size="xl" image="/dashboard.png" />
</template>
