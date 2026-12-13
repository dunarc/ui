<script setup lang="ts">
import { Heart } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XMagnetic } from '@/components/x/magnetic';
</script>

<template>
    <div class="flex items-center gap-4">
        <XMagnetic><XButton icon severity="secondary" aria-label="Like"><Heart class="size-4" /></XButton></XMagnetic>
        <XMagnetic :strength="0.45"><XButton shape="pill">Get started</XButton></XMagnetic>
    </div>
</template>
