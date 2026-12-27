<script setup lang="ts">
import { Camera, Clock, FolderPlus, Globe, Image, Mail, Package, ShieldCheck } from '@dunarc/icons';

const icons = [Mail, Clock, Image, Camera, ShieldCheck, Globe, FolderPlus, Package];

// In every one of these icons the first shape is the main one and the rest are details inside it.
const styles = [
    { name: 'Two-tone', class: '[&>:not(:first-child)]:opacity-40' },
    { name: 'Solid', class: '[&>:first-child]:fill-current [&>:not(:first-child)]:stroke-card' },
];
</script>

<!-- Drawn from the line icons, to give an idea of the two styles. -->
<template>
    <div class="absolute inset-0 grid content-center gap-6 px-8 max-md:px-4">
        <div v-for="style in styles" :key="style.name" class="grid gap-2.5">
            <p class="font-medium text-muted-foreground">{{ style.name }}</p>
            <div class="grid grid-cols-8 gap-2.5 @max-lg:grid-cols-5">
                <span v-for="(icon, index) in icons" :key="index" :class="['grid h-18 place-items-center rounded-lg border border-border bg-card', index > 4 && '@max-lg:hidden']"><component :is="icon" :class="['size-8', style.class]" /></span>
            </div>
        </div>
    </div>
</template>
