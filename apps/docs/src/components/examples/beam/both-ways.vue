<script setup lang="ts">
import { Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const person = ref<HTMLElement>();
const ai = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="person" :class="node"><User class="size-5" /></span>
        <span ref="ai" :class="node"><Sparkles class="size-5 text-primary-ink" /></span>
        <XBeam :container="box" :from="person" :to="ai" :start-y-offset="10" :end-y-offset="10" :curvature="-20" />
        <XBeam :container="box" :from="person" :to="ai" :start-y-offset="-10" :end-y-offset="-10" :curvature="20" reverse />
    </div>
</template>
