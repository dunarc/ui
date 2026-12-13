<script setup lang="ts">
import { XPersonPreview, type XPerson } from '@/components/x/person-preview';
import { people } from '../../media';

const ada: XPerson = { ...people.ada, role: 'Engineer', email: 'ada@example.com' };
const team: XPerson[] = [
    { ...people.ada, role: 'Engineer', presence: 'online' },
    { ...people.kelechi, role: 'Designer', presence: 'away' },
    { ...people.sara, role: 'Engineer', presence: 'busy' },
    { ...people.nnamdi, role: 'Support', presence: 'offline' },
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
