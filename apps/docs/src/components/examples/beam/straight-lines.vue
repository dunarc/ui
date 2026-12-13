<script setup lang="ts">
import { Calendar, Database, FileText, Folder, Mail, Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const person = ref<HTMLElement>();
const sources = ref<HTMLElement[]>([]);

const icons = [Folder, FileText, Calendar, Mail, Database];
const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex h-100 w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <div class="flex flex-col justify-center gap-2">
            <span v-for="(icon, index) in icons" :key="index" ref="sources" :class="node"><component :is="icon" class="size-5" /></span>
        </div>
        <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
        <span ref="person" :class="node"><User class="size-5" /></span>
        <XBeam v-for="(source, index) in sources" :key="index" :container="box" :from="source" :to="ai" straight />
        <XBeam :container="box" :from="ai" :to="person" />
    </div>
</template>
