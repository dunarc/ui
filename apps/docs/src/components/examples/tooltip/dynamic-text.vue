<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';

const saved = ref(false);
</script>

<template>
    <XButton
        v-tooltip="saved ? 'Remove from favourites' : 'Add to favourites'"
        severity="secondary"
        :aria-pressed="saved"
        @click="saved = !saved"
    >
        Favourite
    </XButton>
</template>
