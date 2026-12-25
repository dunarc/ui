<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { XSwitch } from '@/components/x/switch';
import { XTextarea } from '@/components/x/textarea';

const open = ref(false);
const name = ref('');
const notes = ref('');
const another = ref(false);

function create(): void {
    name.value = '';
    notes.value = '';
    open.value = another.value;
}
</script>

<template>
    <XButton @click="open = true">New project</XButton>
    <XDialog v-model:open="open" variant="compose" title="New project" description="Name the project, then create it." size="lg">
        <template #context><span class="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">Halcyon Studio</span></template>
        <XInput v-model="name" plain aria-label="Project name" placeholder="Project name" class="text-2xl font-semibold" />
        <XTextarea v-model="notes" plain aria-label="Description" placeholder="Add a short description…" :rows="2" class="mt-1" />
        <template #footer>
            <XSwitch v-model="another" label="Create another" />
            <XButton severity="secondary" scheme="ghost" class="ml-auto" @click="open = false">Cancel</XButton>
            <XButton :disabled="!name" @click="create">Create project</XButton>
        </template>
    </XDialog>
</template>
