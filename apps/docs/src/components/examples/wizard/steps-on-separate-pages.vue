<script setup lang="ts">
import { ref } from 'vue';
import { XWizardSteps } from '@/components/x/wizard';

const steps = [
    { value: 'upload', title: 'Upload' },
    { value: 'match', title: 'Match columns' },
    { value: 'preview', title: 'Preview' },
    { value: 'done', title: 'Done' },
];
const current = ref('preview');
</script>

<template>
    <XWizardSteps :steps="steps" :current="current" clickable @select="current = $event.value" />
</template>
