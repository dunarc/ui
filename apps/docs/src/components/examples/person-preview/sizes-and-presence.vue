<script setup lang="ts">
import { XPersonPreview, type XPerson } from '@/components/x/person-preview';

const ada: XPerson = { name: 'Ada Lovelace', role: 'Engineer', email: 'ada@example.com' };
const team: XPerson[] = [
    { name: 'Ada Lovelace', role: 'Engineer', presence: 'online' },
    { name: 'Tim Berners-Lee', role: 'Designer', presence: 'away' },
    { name: 'Sophie Wilson', role: 'Engineer', presence: 'busy' },
    { name: 'Nnamdi Musa', role: 'Support', presence: 'offline' },
];
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <div class="flex flex-wrap items-center justify-center gap-7">
            <XPersonPreview :person="ada" size="xs" />
            <XPersonPreview :person="ada" />
            <XPersonPreview :person="ada" size="md" />
        </div>
        <div class="flex items-center gap-4">
            <XPersonPreview v-for="person in team" :key="person.name" :person="person" size="md" avatar-only />
        </div>
    </div>
</template>
