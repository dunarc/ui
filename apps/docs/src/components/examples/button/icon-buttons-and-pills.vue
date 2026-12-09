<script setup lang="ts">
import { Pencil, Plus, Trash2 } from '@lucide/vue';
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-3">
        <XButton icon scheme="outline" severity="secondary" aria-label="Edit"><Pencil class="size-5" :stroke-width="1.5" /></XButton>
        <XButton icon scheme="ghost" severity="neutral" aria-label="Delete"><Trash2 class="size-5" :stroke-width="1.5" /></XButton>
        <XButton icon shape="pill" aria-label="Add"><Plus class="size-5" :stroke-width="1.5" /></XButton>
        <XButton shape="pill">Follow</XButton>
    </div>
</template>
