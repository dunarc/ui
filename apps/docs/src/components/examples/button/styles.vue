<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="-m-1 w-[calc(100%+0.5rem)] overflow-x-auto p-1">
        <div class="grid min-w-[34rem] grid-cols-[5.5rem_repeat(4,minmax(6.5rem,1fr))] items-center justify-items-start gap-3.5 text-sm">
            <span />
            <span class="text-muted-foreground">Solid</span>
            <span class="text-muted-foreground">Outline</span>
            <span class="text-muted-foreground">Ghost</span>
            <span class="text-muted-foreground">Link</span>

            <span class="text-muted-foreground">Primary</span>
            <XButton>Save</XButton>
            <XButton scheme="outline">Save</XButton>
            <XButton scheme="ghost">Save</XButton>
            <XButton scheme="link">Save</XButton>

            <span class="text-muted-foreground">Secondary</span>
            <XButton severity="secondary">Save</XButton>
            <XButton severity="secondary" scheme="outline">Save</XButton>
            <XButton severity="secondary" scheme="ghost">Save</XButton>
            <XButton severity="secondary" scheme="link">Save</XButton>

            <span class="text-muted-foreground">Neutral</span>
            <XButton severity="neutral">Save</XButton>
            <XButton severity="neutral" scheme="outline">Save</XButton>
            <XButton severity="neutral" scheme="ghost">Save</XButton>
            <XButton severity="neutral" scheme="link">Save</XButton>

            <span class="text-muted-foreground">Danger</span>
            <XButton severity="danger">Save</XButton>
            <XButton severity="danger" scheme="outline">Save</XButton>
            <XButton severity="danger" scheme="ghost">Save</XButton>
            <XButton severity="danger" scheme="link">Save</XButton>
        </div>
    </div>
</template>
