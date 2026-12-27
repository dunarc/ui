<script setup lang="ts">
import { Bold, Heading1, Image, Italic, Link, List, Underline } from '@dunarc/icons';

const tools = [Bold, Italic, Underline, Heading1, List, Link, Image];
const menu = [
    { name: 'Picture', icon: Image },
    { name: 'List', icon: List },
    { name: 'Link', icon: Link },
];
</script>

<template>
    <div class="absolute inset-x-10 top-8 -bottom-5 rounded-lg border border-border bg-card max-md:inset-x-4 max-md:top-5">
        <div class="flex gap-1 border-b border-border px-2.5 py-2 text-muted-foreground">
            <span v-for="(tool, index) in tools" :key="index" :class="['grid size-7 place-items-center rounded-md', index === 0 && 'bg-muted text-foreground']"><component :is="tool" class="size-4" /></span>
        </div>
        <div class="px-7 py-5.5 text-[0.9063rem] leading-[1.7] max-md:p-4.5">
            <p class="mb-2 text-2xl leading-tight font-semibold tracking-[-0.03em]">Notes from the launch</p>
            <p>We opened the new shop on Friday, and <span class="rounded-sm bg-info-ink/15 px-0.75 py-px text-info-ink">the first orders came in before noon</span>. By Sunday we had sold every blue one, so we have ordered more.</p>
            <div class="relative mt-2.5 text-muted-foreground">
                /<span class="caret ms-px inline-block h-4.5 w-0.5 bg-(--glow) align-[-3px]" />
                <div class="absolute top-0 left-6 w-51 rounded-lg border border-border-strong bg-card p-1.5 text-[0.8125rem] text-foreground">
                    <p v-for="(item, index) in menu" :key="item.name" :class="['flex h-8.5 items-center gap-2.5 rounded-md px-2.5', index === 0 && 'bg-muted']"><component :is="item.icon" class="size-4" />{{ item.name }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.caret {
    animation: caret 1.1s steps(1) infinite;
}

@keyframes caret {
    50% {
        opacity: 0;
    }
}
</style>
