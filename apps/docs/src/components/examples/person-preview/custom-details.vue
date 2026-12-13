<script setup lang="ts">
import { MapPin } from '@dunarc/icons';
import { XPersonPreview } from '@/components/x/person-preview';
import { people } from '../../media';

const ada = {
    ...people.ada,
    role: 'Engineer',
    department: 'Research',
    email: 'ada@example.com',
    phone: '+234 801 234 5678',
    presence: 'online' as const,
};
</script>

<template>
    <XPersonPreview :person="ada" :details="[{ icon: MapPin, text: 'Lagos, 14:20' }]" />
</template>
