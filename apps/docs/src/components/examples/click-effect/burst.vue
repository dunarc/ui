<script setup lang="ts">
import { Heart } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XClickEffect } from '@/components/x/click-effect';

const liked = ref(false);
</script>

<template>
    <XClickEffect variant="burst" color="var(--chart-5)" class="inline-flex rounded-full">
        <XButton icon shape="pill" severity="secondary" :aria-pressed="liked" aria-label="Like" @click="liked = !liked">
            <Heart :class="['size-4', liked && 'fill-current text-(--chart-5)']" />
        </XButton>
    </XClickEffect>
</template>
