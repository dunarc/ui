<script setup lang="ts">
import { Bell, Calendar, FileText, Mail, Messages, Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const person = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const outputs = ref<HTMLElement[]>([]);

const icons = [Mail, Messages, Bell, Calendar, FileText];
const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex h-100 w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="person" :class="node"><User class="size-5" /></span>
        <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
        <div class="flex flex-col justify-center gap-2">
            <span v-for="(icon, index) in icons" :key="index" ref="outputs" :class="node"><component :is="icon" class="size-5" /></span>
        </div>
        <XBeam :container="box" :from="person" :to="ai" :duration="3" />
        <XBeam v-for="(output, index) in outputs" :key="index" :container="box" :from="output" :to="ai" :duration="3" reverse />
    </div>
</template>
