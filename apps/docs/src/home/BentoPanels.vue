<script setup lang="ts">
import { ref } from 'vue';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { XInput } from '@/components/x/input';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const drawer = ref(false);
const sheet = ref(false);
</script>

<template>
    <div class="relative h-37.5 overflow-hidden rounded-[1.125rem] bg-background text-xs text-foreground/80">
        <button type="button" :class="['absolute inset-y-3.5 right-3.5 flex w-[38%] rounded-lg border border-border bg-muted p-3 transition-transform hover:-translate-x-1', focusClass]" @click="drawer = true">Drawer</button>
        <button type="button" :class="cn('absolute right-[46%] bottom-0 left-3.5 flex h-18 flex-col items-center gap-2 rounded-t-lg border border-b-0 border-border bg-muted pt-2 transition-[height] hover:h-20', focusClass, 'focus-visible:-outline-offset-2')" @click="sheet = true"><span class="h-1 w-8.5 rounded-pill bg-border-strong" />Bottom sheet</button>
    </div>
    <XDrawer v-model:open="drawer" title="Edit customer" description="A panel that keeps the page in view.">
        <div class="flex flex-col gap-5"><XInput label="Name" model-value="Acme Ltd" autocomplete="off" /><XInput label="Email" model-value="hello@acme.example" autocomplete="off" /></div>
        <template #footer><XButton severity="secondary" @click="drawer = false">Cancel</XButton><XButton @click="drawer = false">Save</XButton></template>
    </XDrawer>
    <XBottomSheet v-model:open="sheet" title="Share invoice" description="Drag it down to close it."><XButton block @click="sheet = false">Copy link</XButton></XBottomSheet>
</template>
