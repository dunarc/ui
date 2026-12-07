<script setup lang="ts">
import { XPersonPreview } from '@/components/x/person-preview';

const ada = {
    name: 'Ada Lovelace',
    role: 'Engineer',
    department: 'Product',
    email: 'ada@example.com',
    phone: '+234 801 234 5678',
    presence: 'online' as const,
};
</script>

<template>
    <XPersonPreview :person="ada" href="#" />
</template>
