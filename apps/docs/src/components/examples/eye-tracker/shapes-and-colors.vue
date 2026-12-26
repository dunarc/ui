<script setup lang="ts">
import { XEyeTracker } from '@/components/x/eye-tracker';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-5">
        <XEyeTracker class="w-18" />
        <XEyeTracker shape="circle" color="#6b2a6e" eye-color="#fff" class="w-18" />
        <XEyeTracker shape="flower" color="#f2b53a" eye-color="#0d0d0d" class="w-18" />
        <XEyeTracker shape="arch" color="#2f6fd6" eye-color="#fff" class="w-18" />
        <XEyeTracker shape="drop" color="#157f3c" eye-color="#fff" class="w-18" />
    </div>
</template>
