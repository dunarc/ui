<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Listing photos" variant="featured" :items="[]" required error="Add at least one photo of the house." />
    </div>
</template>
