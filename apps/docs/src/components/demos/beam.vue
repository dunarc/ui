<script setup lang="ts">
import { Calendar, Database, FileText, Folder, Mail, Messages, Sparkles } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const files = ref<HTMLElement>();
const notes = ref<HTMLElement>();
const chat = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const docs = ref<HTMLElement>();
const data = ref<HTMLElement>();
const mail = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <figure class="flex w-full flex-col gap-4">
        <div ref="box" class="relative flex h-75 w-full items-center justify-center overflow-hidden p-10">
            <div class="flex size-full max-h-50 max-w-lg flex-col items-stretch justify-between gap-10">
                <div class="flex flex-row items-center justify-between">
                    <span ref="files" :class="node"><Folder class="size-5" /></span>
                    <span ref="docs" :class="node"><FileText class="size-5" /></span>
                </div>
                <div class="flex flex-row items-center justify-between">
                    <span ref="notes" :class="node"><Calendar class="size-5" /></span>
                    <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
                    <span ref="data" :class="node"><Database class="size-5" /></span>
                </div>
                <div class="flex flex-row items-center justify-between">
                    <span ref="chat" :class="node"><Messages class="size-5" /></span>
                    <span ref="mail" :class="node"><Mail class="size-5" /></span>
                </div>
            </div>
            <XBeam :container="box" :from="files" :to="ai" :curvature="-75" :end-y-offset="-10" />
            <XBeam :container="box" :from="notes" :to="ai" />
            <XBeam :container="box" :from="chat" :to="ai" :curvature="75" :end-y-offset="10" />
            <XBeam :container="box" :from="docs" :to="ai" :curvature="-75" :end-y-offset="-10" />
            <XBeam :container="box" :from="data" :to="ai" />
            <XBeam :container="box" :from="mail" :to="ai" :curvature="75" :end-y-offset="10" />
        </div>
        <figcaption class="text-center text-sm text-muted-foreground">Files, calendar, chats, documents, data and email all feed the assistant.</figcaption>
    </figure>
</template>
