<script setup lang="ts">
import { ref } from 'vue';
import { XHighlighter } from '@/components/x/highlighter';
import { XSwitch } from '@/components/x/switch';

const marked = ref(true);
</script>

<template>
    <div class="flex flex-col items-center gap-6">
        <p class="text-lg">
            Delivery takes <XHighlighter action="box" :show="marked">two working days</XHighlighter>.
        </p>
        <XSwitch v-model="marked" label="Show the mark" />
    </div>
</template>
