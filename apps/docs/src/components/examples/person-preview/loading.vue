<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { XPersonPreview, type XPerson } from '@/components/x/person-preview';
import { people } from '../../media';

const person = ref<XPerson>({ ...people.ada, role: 'Engineer', presence: 'online' });
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// A pretend request: the details arrive a second after the card first opens.
function loadDetails() {
    if (person.value.email || loading.value) return;
    loading.value = true;
    timer = setTimeout(() => {
        person.value = { ...person.value, department: 'Research', email: 'ada@example.com', phone: '+234 801 234 5678' };
        loading.value = false;
    }, 1200);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <XPersonPreview :person="person" :loading="loading" @open="loadDetails" />
</template>
