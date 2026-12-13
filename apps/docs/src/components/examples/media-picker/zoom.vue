<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
import { library } from './library';
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Photos" :items="library.slice(0, 4)" zoom />
    </div>
</template>
