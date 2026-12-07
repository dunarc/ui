<script setup lang="ts">
import { XMediaQuery } from '@/components/x/media-query';
</script>

<template>
    <div class="rounded-lg border border-border bg-card px-6 py-5 text-center text-sm">
        <XMediaQuery min="768px">This screen is 768px or wider.</XMediaQuery>
        <XMediaQuery max="767px">This screen is narrower than 768px.</XMediaQuery>
    </div>
</template>
