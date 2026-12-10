<script setup lang="ts">
import { FileText, Plus, Users } from '@dunarc/icons';
import { ref } from 'vue';
import { XCommandPalette, XSearchTrigger, type XCommandItem } from '@/components/x/command';

const open = ref(false);
const chosen = ref('');

const items: XCommandItem[] = [
    { value: 'invoices', label: 'Invoices', group: 'Pages', icon: FileText },
    { value: 'customers', label: 'Customers', group: 'Pages', icon: Users },
    { value: 'new', label: 'New invoice', group: 'Actions', icon: Plus, keywords: 'create bill', shortcut: ['N'] },
];
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-3">
        <XSearchTrigger @click="open = true" />
        <p v-if="chosen" role="status" class="text-sm text-muted-foreground">You chose {{ chosen }}.</p>
    </div>
    <XCommandPalette v-model:open="open" :items="items" :shortcut="false" @select="chosen = $event.label" />
</template>
