<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
import type { XPerson } from '@/components/x/person-preview';

defineProps<{ person: XPerson }>();
</script>

<template>
    <div class="-mx-4 -mt-4 h-14 bg-muted" />
    <XAvatar :name="person.name" :src="person.src" size="lg" class="-mt-7 ring-4 ring-popover" />
    <p class="mt-3 font-semibold">{{ person.name }}</p>
    <p class="text-muted-foreground">Joined in 2024</p>
    <p class="mt-4 flex gap-6">
        <span><b class="font-semibold">128</b> <span class="text-muted-foreground">reviews</span></span>
        <span><b class="font-semibold">4.9</b> <span class="text-muted-foreground">rating</span></span>
    </p>
</template>
